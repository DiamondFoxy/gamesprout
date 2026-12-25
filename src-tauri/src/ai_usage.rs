//! Counts how the assistant is used on this device. Only a day, a fixed label
//! and a number are kept: never a question, an answer, a file or a learner.
use crate::local_accounts::{admin, audit, database, failure};
use rusqlite::{params, Connection};
use serde_json::{json, Value};
use tauri::AppHandle;

/// The only labels that can be stored, so no other text can get in.
const KINDS: &[&str] = &[
    "lessons",
    "ultra-lite",
    "lite",
    "standard",
    "advanced",
    "missing",
    "unclear",
    "refused",
    "stopped",
    "error",
];
const KEEP_DAYS: u32 = 90;

fn prepare(db: &Connection) -> Result<(), String> {
    db.execute_batch(
        "CREATE TABLE IF NOT EXISTS ai_usage(day TEXT NOT NULL, kind TEXT NOT NULL,
            count INTEGER NOT NULL, PRIMARY KEY(day,kind)) WITHOUT ROWID;",
    )
    .map_err(failure)
}
fn record(db: &Connection, kind: &str) -> Result<(), String> {
    if !KINDS.contains(&kind) {
        return Err("Unknown usage label.".into());
    }
    db.execute(
        "INSERT INTO ai_usage(day,kind,count) VALUES(date('now','localtime'),?1,1)
            ON CONFLICT(day,kind) DO UPDATE SET count=count+1",
        [kind],
    )
    .map_err(failure)?;
    db.execute(
        "DELETE FROM ai_usage WHERE day<date('now','localtime',?1)",
        [format!("-{KEEP_DAYS} days")],
    )
    .map_err(failure)?;
    Ok(())
}
fn read(db: &Connection) -> Result<Value, String> {
    let mut statement = db
        .prepare("SELECT day,kind,count FROM ai_usage ORDER BY day DESC,kind")
        .map_err(failure)?;
    let rows = statement
        .query_map(params![], |row| {
            Ok(json!({"day":row.get::<_, String>(0)?,"kind":row.get::<_, String>(1)?,"count":row.get::<_, i64>(2)?}))
        })
        .map_err(failure)?
        .collect::<Result<Vec<_>, _>>()
        .map_err(failure)?;
    Ok(json!(rows))
}

#[tauri::command]
pub async fn ai_usage(app: AppHandle, action: String, kind: Option<String>) -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let db = database(&app)?;
        prepare(&db)?;
        match action.as_str() {
            "record" => record(&db, kind.as_deref().unwrap_or_default()).map(|()| Value::Null),
            "read" => {
                admin(&app, &db)?;
                read(&db)
            }
            "clear" => {
                let actor = admin(&app, &db)?;
                db.execute("DELETE FROM ai_usage", []).map_err(failure)?;
                audit(&db, &actor, "Cleared AI usage counts", "AI Assistant")?;
                Ok(Value::Null)
            }
            _ => Err("Unknown usage action.".into()),
        }
    })
    .await
    .map_err(failure)?
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn counts_by_day_and_never_stores_a_question() {
        let db = Connection::open_in_memory().unwrap();
        prepare(&db).unwrap();
        db.execute("INSERT INTO ai_usage VALUES('2020-01-01','lessons',4)", []).unwrap();
        for kind in ["lessons", "lessons", "standard"] {
            record(&db, kind).unwrap();
        }
        assert!(record(&db, "How do I make a door open?").is_err());
        assert!(record(&db, "").is_err());
        let rows = read(&db).unwrap();
        let rows = rows.as_array().unwrap();
        // Counts older than the limit are gone.
        assert_eq!(rows.len(), 2);
        assert_eq!((rows[0]["kind"].as_str(), rows[0]["count"].as_i64()), (Some("lessons"), Some(2)));
        assert!(rows.iter().all(|row| row.as_object().unwrap().len() == 3));
    }
    #[cfg(desktop)]
    #[test]
    fn every_model_has_a_label() {
        assert!(crate::ai::MODELS.iter().all(|model| KINDS.contains(&model.id())));
    }
}
