git init -q && git add -A && git commit -qm 'Initial commit'
git init -q --bare ~/.local/share/github/acme/invoices.git && git remote add origin git@github.com:acme/invoices.git && git push -q -u origin main

git clone -q git@github.com:acme/invoices.git /tmp/marta && cd /tmp/marta
sed -i 's/getMonth()/getUTCMonth()/' src/total.js
git -c user.name=Marta -c user.email=marta@example.invalid commit -qam "fix: read the invoice month in UTC" && git push -q
rm -rf /tmp/marta
