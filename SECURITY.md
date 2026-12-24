# Security

## Report a problem

Do not post security problems in a public issue. Contact the repository owner privately through GitHub. Say what happened, which version you used and how to repeat it.

Only the latest version gets fixes.

## How the local AI is protected

- It runs on your computer and only accepts connections from the app, using a new random key each time.
- The engine and models come from fixed addresses. The app checks their size and SHA-256 before using them.
- Questions and scripts you attach are not sent to an online service.
- The assistant cannot run commands. It reads text you paste or attach, and code files in one project folder that you choose.
- It changes a file only when you select Apply. A backup is saved and checked first, and you can undo the change.
- AI answers can be wrong. Read code before you use it and test it in a copy of your project.
