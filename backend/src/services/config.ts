// Reads backend settings from environment variables.
// Locally they come from local.settings.json; in Azure, from the app settings.

/** Returns a required setting, or fails naming the one that is missing. */
function requireSetting(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required setting: ${name}`);
  return value;
}

// Each group is read on demand, so a missing storage setting cannot break database-only endpoints.
export const getDatabaseConfig = () => ({
  connectionString: requireSetting('COSMOS_CONNECTION_STRING'),
  databaseName: requireSetting('COSMOS_DATABASE_NAME'),
});

export const getStorageConfig = () => ({
  connectionString: requireSetting('STORAGE_CONNECTION_STRING'),
  containerName: requireSetting('STORAGE_CONTAINER_NAME'),
});
