import IProjectVaultToolsSettings from "./Settings/IProjectVaultToolsSettings";

export const CODE_BLOCK_PROCESSORS = {
    DAY_SUMMARY: "pvt-day-summary"
};

export const DEFAULT_SETTINGS: IProjectVaultToolsSettings = {
    tasksHeadingName: "To-Do",
    pathToExcludeFromSummary: "Tasks/Uncategorized",
    groupByProject: false
};

export const EVENTS = {
    DATAVIEW: {
        METADATA_CHANGE: "dataview:metadata-change"
    },
    PROJECT_VAULT_TOOLS: {
        SETTINGS_UPDATED: "project-vault-tools:settings-updated"
    },
    VAULT: {
        RENAME: "rename"
    }
};