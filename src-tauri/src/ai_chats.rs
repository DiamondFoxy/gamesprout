//! Assistant chats that a learner chose to keep. They belong to one account on
//! this device. Every action works on the signed-in account only, so there is
//! no way to ask for another account's chats, also not for an admin.
use crate::local_accounts::{active, database, failure, now};
use rusqlite::{params, Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use tauri::AppHandle;

const MOST_CHATS: u32 = 50;
const MOST_ENTRIES: usize = 100;

/// All that is kept of one question. Other fields are refused, so an attached
/// script cannot be saved by mistake.
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Entry {
    question: String,
    text: String,
    ai: bool,
    stopped: bool,
    /// Ids of lessons and guides in the app.
    guide: Option<String>,
    sources: Vec<String>,
}
#[derive(Deserialize)]
struct Chat { id: String, title: String, entries: Vec<Entry> }

fn prepare(db: &Connection) -> Result<(), String> {
    db.execute_batch(
        "CREATE TABLE IF NOT EXISTS ai_chat_owners(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE);
        CREATE TABLE IF NOT EXISTS ai_chats(
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, id TEXT NOT NULL,
            title TEXT NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(user_id,id)
        );",
    )
    .map_err(failure)
}
/// The daily copies of the database leave chats out. Otherwise a chat that the
/// learner deleted would stay in them for a week.
pub fn leave_out(copy: &Connection) -> Result<(), String> {
    copy.execute_batch("DROP TABLE IF EXISTS ai_chats; VACUUM;").map_err(failure)
}
fn title(text: &str) -> Result<String, String> {
    let line = text.split_whitespace().collect::<Vec<_>>().join(" ");
    if line.is_empty() { return Err("Give the chat a name.".into()); }
    Ok(line.chars().take(80).collect())
}
fn saving(db: &Connection, owner: &str) -> Result<bool, String> {
    db.query_row("SELECT EXISTS(SELECT 1 FROM ai_chat_owners WHERE user_id=?1)", [owner], |row| row.get(0)).map_err(failure)
}
fn list(db: &Connection, owner: &str) -> Result<Value, String> {
    let mut statement = db.prepare("SELECT id,title,at FROM ai_chats WHERE user_id=?1 ORDER BY at DESC,rowid DESC").map_err(failure)?;
    let chats = statement
        .query_map([owner], |row| Ok(json!({"id":row.get::<_, String>(0)?,"title":row.get::<_, String>(1)?,"at":row.get::<_, i64>(2)?})))
        .map_err(failure)?
        .collect::<Result<Vec<_>, _>>()
        .map_err(failure)?;
    Ok(json!({"on":saving(db, owner)?,"chats":chats}))
}
fn save(db: &Connection, owner: &str, data: Value) -> Result<(), String> {
    if !saving(db, owner)? { return Err("Saving chats is turned off.".into()); }
    let chat: Chat = serde_json::from_value(data).map_err(|_| "This chat cannot be saved.")?;
    let fits = chat.entries.len() <= MOST_ENTRIES
        && !chat.entries.is_empty()
        && (1..=40).contains(&chat.id.len())
        && chat.entries.iter().all(|entry| {
            entry.question.len() <= 16_000 && entry.text.len() <= 60_000 && entry.sources.len() <= 5
                && entry.sources.iter().chain(&entry.guide).all(|id| id.len() <= 200)
        });
    if !fits { return Err("This chat cannot be saved.".into()); }
    // A new save keeps the name that the learner gave the chat.
    db.execute(
        "INSERT INTO ai_chats(user_id,id,title,body,at) VALUES(?1,?2,?3,?4,?5)
            ON CONFLICT(user_id,id) DO UPDATE SET body=excluded.body,at=excluded.at",
        params![owner, chat.id, title(&chat.title)?, serde_json::to_string(&chat.entries).map_err(failure)?, now()],
    )
    .map_err(failure)?;
    db.execute(
        "DELETE FROM ai_chats WHERE user_id=?1 AND id NOT IN
            (SELECT id FROM ai_chats WHERE user_id=?1 ORDER BY at DESC,rowid DESC LIMIT ?2)",
        params![owner, MOST_CHATS],
    )
    .map_err(failure)?;
    Ok(())
}
fn act(db: &Connection, owner: &str, action: &str, data: Value) -> Result<Value, String> {
    let id = data["id"].as_str().unwrap_or_default().to_owned();
    match action {
        "list" => return list(db, owner),
        "on" => { db.execute("INSERT OR IGNORE INTO ai_chat_owners(user_id) VALUES(?1)", [owner]).map_err(failure)?; }
        "off" => { db.execute("DELETE FROM ai_chat_owners WHERE user_id=?1", [owner]).map_err(failure)?; }
        "save" => save(db, owner, data)?,
        "open" => {
            let body: Option<String> = db
                .query_row("SELECT body FROM ai_chats WHERE user_id=?1 AND id=?2", params![owner, id], |row| row.get(0))
                .optional().map_err(failure)?;
            return serde_json::from_str(&body.ok_or("This chat was not found.")?).map_err(failure);
        }
        "rename" => {
            let name = title(data["title"].as_str().unwrap_or_default())?;
            db.execute("UPDATE ai_chats SET title=?3 WHERE user_id=?1 AND id=?2", params![owner, id, name]).map_err(failure)?;
        }
        "delete" => { db.execute("DELETE FROM ai_chats WHERE user_id=?1 AND id=?2", params![owner, id]).map_err(failure)?; }
        "deleteAll" => { db.execute("DELETE FROM ai_chats WHERE user_id=?1", [owner]).map_err(failure)?; }
        _ => return Err("Unknown chat action.".into()),
    }
    if action.starts_with("delete") {
        // Also clear the text from the log file that SQLite writes first.
        let _ = db.query_row("PRAGMA wal_checkpoint(TRUNCATE)", [], |_| Ok(()));
    }
    list(db, owner)
}

#[tauri::command]
pub async fn ai_chats(app: AppHandle, owner: String, action: String, data: Value) -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let db = database(&app)?;
        let signed_in = active(&app, &db)?.ok_or("Sign in to save chats.")?;
        // The page can be older than the sign-in, so it names its account.
        if signed_in != owner { return Err("Account changed.".into()); }
        prepare(&db)?;
        act(&db, &signed_in, &action, data)
    })
    .await
    .map_err(failure)?
}

#[cfg(test)]
mod tests {
    use super::*;
    fn users(path: &std::path::Path) -> Connection {
        let db = Connection::open(path).unwrap();
        db.execute_batch("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA secure_delete=ON;
            CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users VALUES('a'),('b');").unwrap();
        prepare(&db).unwrap();
        db
    }
    fn chat(id: &str, question: &str) -> Value {
        json!({"id":id,"title":question,"entries":[{"question":question,"text":"Answer","ai":true,"stopped":false,"guide":null,"sources":["glossary:collider"]}]})
    }
    #[test]
    fn nothing_is_saved_before_the_learner_turns_it_on() {
        let dir = tempfile::tempdir().unwrap();
        let db = users(&dir.path().join("test.sqlite3"));
        assert!(act(&db, "a", "save", chat("1", "Hello")).unwrap_err().contains("turned off"));
        act(&db, "a", "on", Value::Null).unwrap();
        assert_eq!(act(&db, "a", "save", chat("1", "Hello")).unwrap()["chats"].as_array().unwrap().len(), 1);
        // Turning it off keeps the chats until the learner deletes them.
        assert_eq!(act(&db, "a", "off", Value::Null).unwrap()["chats"].as_array().unwrap().len(), 1);
        assert!(act(&db, "a", "save", chat("2", "Hello")).is_err());
    }
    #[test]
    fn another_account_cannot_read_change_or_delete_a_chat() {
        let dir = tempfile::tempdir().unwrap();
        let db = users(&dir.path().join("test.sqlite3"));
        for user in ["a", "b"] { act(&db, user, "on", Value::Null).unwrap(); }
        act(&db, "a", "save", chat("1", "Mine")).unwrap();
        assert!(act(&db, "b", "open", json!({"id":"1"})).is_err());
        for action in ["rename", "delete", "deleteAll"] { act(&db, "b", action, json!({"id":"1","title":"Taken"})).unwrap(); }
        act(&db, "b", "save", chat("1", "Other")).unwrap();
        assert_eq!(act(&db, "a", "list", Value::Null).unwrap()["chats"][0]["title"], "Mine");
        assert_eq!(act(&db, "a", "open", json!({"id":"1"})).unwrap()[0]["question"], "Mine");
        // Deleting an account deletes its chats and nobody else's.
        db.execute("DELETE FROM users WHERE id='a'", []).unwrap();
        let left: Vec<String> = db.prepare("SELECT user_id FROM ai_chats").unwrap().query_map([], |row| row.get(0)).unwrap().map(Result::unwrap).collect();
        assert_eq!(left, ["b"]);
    }
    #[test]
    fn refuses_files_and_keeps_names_and_the_newest_chats() {
        let dir = tempfile::tempdir().unwrap();
        let db = users(&dir.path().join("test.sqlite3"));
        act(&db, "a", "on", Value::Null).unwrap();
        let mut with_file = chat("1", "Hello");
        with_file["entries"][0]["file"] = json!({"name":"Player.cs","text":"code"});
        assert!(act(&db, "a", "save", with_file).is_err());
        assert!(act(&db, "a", "save", json!({"id":"1","title":"x","entries":[]})).is_err());
        act(&db, "a", "save", chat("1", "Hello")).unwrap();
        act(&db, "a", "rename", json!({"id":"1","title":"  My   door "})).unwrap();
        assert!(act(&db, "a", "rename", json!({"id":"1","title":"  "})).is_err());
        assert_eq!(act(&db, "a", "save", chat("1", "Hello")).unwrap()["chats"][0]["title"], "My door");
        for id in 2..=60 { act(&db, "a", "save", chat(&id.to_string(), "Next")).unwrap(); }
        let chats = act(&db, "a", "list", Value::Null).unwrap();
        assert_eq!(chats["chats"].as_array().unwrap().len(), 50);
        assert_eq!(chats["chats"][0]["id"], "60");
    }
    #[test]
    fn a_deleted_chat_leaves_no_text_in_the_files_or_the_daily_copy() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("test.sqlite3");
        let db = users(&path);
        act(&db, "a", "on", Value::Null).unwrap();
        act(&db, "a", "save", chat("1", "secretquestion")).unwrap();
        let found = || std::fs::read_dir(dir.path()).unwrap().flatten()
            .any(|file| std::fs::read(file.path()).is_ok_and(|data| data.windows(14).any(|part| part == b"secretquestion")));
        assert!(found());
        let copy = tempfile::tempdir().unwrap();
        let copied = copy.path().join("copy.sqlite3");
        db.backup(rusqlite::MAIN_DB, &copied, None).unwrap();
        let opened = Connection::open(&copied).unwrap();
        leave_out(&opened).unwrap();
        drop(opened);
        assert!(!std::fs::read(&copied).unwrap().windows(14).any(|part| part == b"secretquestion"));
        act(&db, "a", "delete", json!({"id":"1"})).unwrap();
        assert!(!found());
    }
}
