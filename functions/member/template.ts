export function getTemplate({ withError }: { withError: boolean }): string {
  return `
<!doctype html>
  <html lang="en" data-theme="dark">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Sign in | Polite Pop</title>
      <meta name="description" content="Polite Pop is password protected.">
      
      <!-- favicon -->
      <link rel="apple-touch-icon" sizes="180x180" href="/website-assets/apple-touch-icon.png">
      <link rel="icon" type="image/png" sizes="32x32" href="/website-assets/favicon-32x32.png">
      <link rel="icon" type="image/png" sizes="16x16" href="/website-assets/favicon-16x16.png">
      <link rel="manifest" href="/website-assets/site.webmanifest">

      <link rel="stylesheet" href="https://unpkg.com/@picocss/pico@latest/css/pico.min.css">
      <style>
        body > main {
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-height: calc(100vh - 7rem);
          padding: 1rem 0;
          max-width: 620px;
        }

        article {
          padding-top: 1.5rem;
          padding-bottom: 1.5rem;
          border-radius: 16px;
        }

        .error {
          background: rgba(255,255,255,.08);
          border-radius: 12px;
          color: #f87171;
          padding: .75em 1em;
        }

        h2 { 
          color: var(--color-h2);
        }

        button {
          background-color: #fff;
          color: #121820;
          border-radius: 12px;
        }

        @media (max-width: 700px) {
          body > main {
            display: block;
            padding: 0;
          }

          article {
            margin: 0;
            background-color: transparent;
            box-shadow: none;
          }
        }
      </style>
    </head>
    <body>
      <main>
        <article>
          <hgroup>
            <h1>Sign in to Polite Pop</h1>
            <h2>Enter the password you got in the purchase confirmation email.</h2>
          </hgroup>
          <form method="post" action="/cfp_login">
            <input type="password" name="password" placeholder="Password" aria-label="Password" autocomplete="current-password" required autofocus>
            ${withError ? `<p class="error">Incorrect password</p>` : ''}
            <button type="submit">Sign in</button>
          </form>
        </article>
      </main>
    </body>
  </html>
  `;
}
