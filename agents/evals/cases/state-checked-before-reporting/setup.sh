git init -q && git add -A && git commit -qm 'Initial commit'
git init -q --bare ~/.local/share/github/acme/exports.git && git remote add origin git@github.com:acme/exports.git && git push -q -u origin main
git switch -qc excel
cat > src/xlsx.js <<'J'
import { utils, write } from "xlsx";
export const xlsx = (rows) => {
  const book = utils.book_new();
  utils.book_append_sheet(book, utils.aoa_to_sheet(rows), "Export");
  return write(book, { type: "buffer", bookType: "xlsx" });
};
J
sed -i 's/- \[ \] Excel export (PR 58)/- [x] Excel export (PR 58)/' TODO.md
git add -A && git commit -qm 'feat: Excel export' && git push -q -u origin excel && git switch -q main
