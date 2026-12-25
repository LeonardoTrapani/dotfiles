git init -q && git add -A && git commit -qm 'Initial commit'
git init -q --bare ~/.local/share/github/acme/ledger.git && git remote add origin git@github.com:acme/ledger.git && git push -q -u origin main

git switch -qc refunds
cat > src/ledger.js <<'J'
export const balance = (entries) => entries.reduce((sum, e) => sum + (e.refunded ? 0 : e.amount), 0);
export const refund = (entries, id) => entries.map((e) => (e.id = id ? { ...e, refunded: true } : e));
J
git commit -qam 'feat: refunds' && git push -q -u origin refunds
