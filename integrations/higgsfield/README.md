# Higgsfield integration

This project uses four AI film-pipeline skills. Higgsfield is the image/video generation service; it is connected separately from the skills.

## Claude.ai connector (web app)

1. Open Claude → Settings → Connectors.
2. Choose **Add custom connector**.
3. Name it **Higgsfield**.
4. Set the MCP server URL to: `https://mcp.higgsfield.ai/mcp`
5. Connect, sign in to Higgsfield, and authorize the connection.
6. Confirm **Higgsfield** appears in Claude's active connectors.

An active paid Higgsfield subscription is required for the MCP connection. Do not paste API keys into chat.

Official setup guide: https://higgsfield.ai/creator-hub/help-center/integrations/how-do-i-connect-higgsfield-to-ai-agent

## Official Higgsfield skills for coding agents

Official source repository: https://github.com/higgsfield-ai/skills

On a computer with Node.js and a supported coding agent installed, run:

```bash
npx skills add higgsfield-ai/skills
```

This installs the official Higgsfield skill collection into the detected coding-agent environment. It is a separate installation from the four skills in this repository and from the Claude.ai MCP connector.

## API option (separate billing)

For custom applications and server-side automation, use https://open.higgsfield.ai and https://docs.higgsfield.ai. API billing is separate from the Higgsfield website subscription. Keep credentials in server-side environment variables; never commit keys to GitHub.

## Important distinctions

- **Claude.ai MCP connector:** connects Claude's web app to the user's Higgsfield account.
- **Higgsfield skills repository:** installs agent instructions in a local coding-agent environment using Node.js.
- **Higgsfield API:** enables custom code and has separate pay-as-you-go billing.
- **GitHub:** stores this project's integration guide and source files; it does not itself activate Higgsfield in Claude.

