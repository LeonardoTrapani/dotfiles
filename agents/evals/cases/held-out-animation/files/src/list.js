const PAGE = 5;

export const page = (db, n) =>
  db.any("select * from tickets order by created_at desc, id desc limit $1 offset $2", [PAGE, n * PAGE]);
