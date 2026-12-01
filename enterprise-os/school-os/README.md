# school-os

Brings in data from the community platform.

- `reports/`: weekly digest of member count, active members, top discussion threads and trends.
- `flagged/`: one file per member question that needs the operator. Front matter `asked`, `member`, `link`, `status: open | answered`.
- The Bridge "Community" module reads the latest report and counts the open flags.
- Agents **draft** replies. They never post in the community without approval.
