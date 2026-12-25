# Email digests

Send each customer a digest of their parcels instead of one email per scan.

- A cron job queues one job per customer with the customer id.
- The worker loads the customer, builds the digest and sends it.

## To settle

- Which hour the digest leaves, and in whose time zone.
- Whether a parcel marked "failed delivery" waits for the digest or goes out at once.
- What happens to customers who turned single emails off: do they get the digest?
- How long we keep sent digests. Legal mentioned 30 days, support wants a year.
- Whether business accounts with 500+ parcels a day get a digest or a CSV.
