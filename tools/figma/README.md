# Moksha UI for Figma

In Figma Desktop, create a local design plugin and keep its assigned ID. Copy that ID into the included manifest as the top-level string property `id` before importing the manifest from the development menu. Alternatively, keep Figma's generated manifest and point its main and ui fields to the two files here. Use the dynamic-page document access setting.

Open the Figma kit tab in Studio, choose your theme and copy the tokens. Run the plugin in a design file, paste the JSON and choose Sync kit. First sync creates six editable component masters per scheme. Use their instances in designs. Subsequent imports update the bound variables in place. The plugin uses no network and never deletes variables or rewrites your instances. Keep the same plugin ID, variable names and board to preserve the link.

The supported direction is Studio to Figma. This kit represents the controls visually and does not implement application logic or upload Figma edits to the repository.
