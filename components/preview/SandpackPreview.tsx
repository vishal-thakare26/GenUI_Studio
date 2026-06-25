import React from 'react';
import { SandpackProvider, SandpackLayout, SandpackPreview as BaseSandpackPreview } from '@codesandbox/sandpack-react';

export default function SandpackPreview({ code }: { code: string }) {
  const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
      body {
        background-color: #141210;
        color: #F2EDE8;
        padding: 1rem;
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

  return (
    <SandpackProvider
      template="react"
      theme="dark"
      files={{
        "/App.js": code,
        "/public/index.html": htmlTemplate
      }}
      customSetup={{
        dependencies: {
          "lucide-react": "latest"
        }
      }}
    >
      <SandpackLayout className="!border-[var(--color-border-default)] !rounded-[var(--radius-lg)] overflow-hidden">
        <BaseSandpackPreview showNavigator={false} style={{ height: 400 }} />
      </SandpackLayout>
    </SandpackProvider>
  );
}
