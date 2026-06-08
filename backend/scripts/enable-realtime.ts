import prisma from '../src/lib/prisma';

async function main() {
  try {
    const existing: any = await prisma.$queryRawUnsafe(`
      SELECT tablename FROM pg_publication_tables WHERE pubname = 'supabase_realtime'
    `);
    const existingTables = new Set(existing.map((t: any) => t.tablename));
    console.log('Current realtime tables:', Array.from(existingTables));

    const targetTables = ['OfficeHourQueue', 'Message', 'LabSession', 'Attendance'];
    for (const table of targetTables) {
      if (!existingTables.has(table)) {
        try {
          await prisma.$queryRawUnsafe(`ALTER PUBLICATION supabase_realtime ADD TABLE "${table}"`);
          console.log(`Added ${table} to supabase_realtime`);
        } catch (err: any) {
          console.warn(`Could not add ${table} to publication:`, err.message);
        }
      } else {
        console.log(`${table} already in supabase_realtime`);
      }
    }
  } catch (err: any) {
    console.error('Error in enable-realtime:', err);
  }
}

main().catch(console.error).finally(() => process.exit(0));
