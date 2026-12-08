// The ID an admin row is found by: the database _id once saved, or the
// temporary _localId given when the row is added (pages/Admin.jsx). Before
// Dec 7 every unsaved row had no ID, so editing one new row changed them all.
export function rowId(island) {
  return island._id ?? island._localId;
}
