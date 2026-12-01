# circle

Brings in data from the community platform.

- `reports/`: weekly digest of member count, active members, top discussion threads and trends.
- `flagged/`: one file per member question that needs the High Priestess. Front matter `asked`, `member`, `link`, `status: open | answered`.
- The Book of Shadows "Community" module reads the latest report and counts the open flags.
- Agents **draft** replies. They never post in the community without approval.
