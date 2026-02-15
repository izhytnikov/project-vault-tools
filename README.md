# Project Vault Tools 
This plugin is designed to support the [project-vault-template](https://github.com/izhytnikov/project-vault-template). Its main function is **generating a day summary** of your tasks and meetings.

---
## Day Summary Generation
The **day summary block** shows the tasks you worked on during the date specified in the file name.
Example summary:
```
Meetings:
- Meeting 1
- Meeting 2

Tasks/Specific:
- Task 1
- Task 2
- Task 3
```
### How to Generate a Day Summary
1. Insert a **code block** with the name `pvt-day-summary` in your daily note file, or any file named in the format `YYYY-MM-DD`.
2. If the file name is **not a valid date**, you will see this error:
`The file name is not a valid date string. It should follow the format YYYY-MM-DD.`
3. Make sure the **Dataview plugin** is installed. Otherwise, this error will appear:
`The Dataview plugin is not installed or is disabled.`
4. Make sure that the file containing the task has the `showTasksInSummary` property set to `true` (or left missing, which defaults to `true`). If the file explicitly has `showTasksInSummary` set to `false`, it will not be included in the summary.

---
## Plugin Settings
You can customize the day summary generation in the **project-vault-tools plugin settings**:
- **Tasks heading name**: Set the heading that contains tasks for the summary.  
    _Default:_ `To-Do`
- **Group summary by project**: If enabled, a separate summary block will be displayed for each project.
    _Default:_ `false`