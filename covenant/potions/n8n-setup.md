# Setting up the Cauldron (n8n): hosting, Google Workspace and OpenRouter

## Where to run n8n
| Option | Cost | Always on? | Webhooks | Choose if |
|---|---|---|---|---|
| n8n Cloud | Monthly plan | Yes | Yes | You want zero server admin |
| Docker on the **Ugreen NAS** | Free | **Yes** (the NAS is always on) | LAN only, unless you add a reverse proxy | **Recommended for this setup.** Same box as the vault, so n8n can read and write `covenant/` directly. |
| Docker Desktop on a laptop | Free | No, it stops when the laptop sleeps | No | Testing only |
| VPS (e.g. Hostinger template) | Low fixed monthly | Yes | Yes | You need public webhooks (SMS, forms from your phone) |

NAS Docker essentials: map port `5678`, and mount `covenant/` into the container (e.g. `/data/covenant`) so Read/Write File nodes can reach the vault. Pin the image version, and back up the n8n data volume.

## Google Workspace OAuth (Drive, Docs, Sheets, Gmail…)
1. console.cloud.google.com → **New project** `n8n-automations`.
2. APIs & Services → Library → enable only the APIs you will use (Drive, Docs and Sheets to start; add Gmail, Forms and Slides later). Fewer scopes means less risk.
3. OAuth consent screen → External → app name, support email, developer contact → **Test users: add your own address.**
4. In n8n, create a Google credential and **copy its OAuth Redirect URL**.
5. Credentials → Create → OAuth client ID → *Web application* → paste the redirect URL under Authorized redirect URIs → Create.
6. Copy the **Client ID and Client Secret straight into your password manager.** The secret is shown only once.
7. Paste both into the n8n credential → Sign in with Google → accept the "unverified app" warning (it's your own app) → Save.

## OpenRouter (one key for many model providers)
1. openrouter.ai → create an account → add a small credit balance.
2. **Set a monthly spending limit on the key.** A looping workflow can burn credit fast.
3. Keys → Create (`n8n-gateway`) → paste it into an n8n *OpenRouter* credential. Store a copy in your password manager.
4. Pick the current model for each tier (`grimoire/README.md` → Model tiers) from OpenRouter's model list.

## Security rules
- Keys and secrets live **only** in n8n credentials and your password manager. Never put them in the vault, in a workflow note or in git.
- n8n's editor must not be reachable from the internet without a login and HTTPS.
