// One collection per scheme also works in files with a single variable mode.
function color(value) {
  if (/^#[0-9a-f]{6}$/i.test(value)) {
    const n = parseInt(value.slice(1), 16);
    return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: 1 };
  }
  const parts = /^rgba\(([\d., ]+)\)$/.exec(value);
  if (parts) {
    const [r,g,b,a] = parts[1].split(',').map(Number);
    if ([r,g,b].every(x => x >= 0 && x <= 255) && a >= 0 && a <= 1) return { r:r/255, g:g/255, b:b/255, a };
  }
  throw Error('Invalid color in theme');
}

function readTokens(text) {
  const data = JSON.parse(text);
  /** @type {{group:string, name:string, type:"COLOR"|"FLOAT", value:RGBA|number}[]} */
  const tokens = [];
  for (const group of ['light','dark','spacing','radius','fontSize','control']) {
    for (const name of Object.keys(data[group] || {})) {
      if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw Error('Invalid token name');
      const raw = data[group][name].$value;
      const paint = group === 'light' || group === 'dark';
      if (!paint && !/^\d+(\.\d+)?px$/.test(raw)) throw Error('Invalid dimension');
      tokens.push({ group: paint ? group : 'layout', name: paint ? name : group + '/' + name,
        type: paint ? 'COLOR' : 'FLOAT', value: paint ? color(raw) : parseFloat(raw) });
    }
  }
  for (const group of ['light','dark','layout']) {
    const required = group === 'layout' ? ['control/height','control/radius','fontSize/md','spacing/md'] :
      ['primary','textOnPrimary','text','surface','background','border','primarySubtle'];
    if (!required.every(name => tokens.some(t => t.group === group && t.name === name)))
      throw Error('Paste a complete Figma token export from the current Studio.');
  }
  return tokens;
}

async function syncKit(text) {
  const tokens = readTokens(text);
  const font = { family: 'Inter', style: 'Medium' };
  await figma.loadFontAsync(font);
  const api = figma.variables;
  const collections = await api.getLocalVariableCollectionsAsync();
  const existing = await api.getLocalVariablesAsync();
  const refs = {};
  for (const group of ['layout','light','dark']) {
    const idKey = 'collection-' + group;
    const collection = collections.find(c => c.id === figma.root.getPluginData(idKey)) ||
      api.createVariableCollection('Moksha / ' + group);
    figma.root.setPluginData(idKey, collection.id);
    for (const t of tokens.filter(t => t.group === group)) {
      const v = existing.find(v => v.variableCollectionId === collection.id && v.name === t.name)
        || api.createVariable(t.name, collection, t.type);
      v.setValueForMode(collection.defaultModeId, t.value);
      refs[group + '/' + t.name] = v;
    }
  }
  function paint(group, key) {
    return [api.setBoundVariableForPaint({ type:'SOLID', color:{ r:0,g:0,b:0 } }, 'color', refs[group + '/' + key])];
  }
  const existingBoard = figma.root.getPluginData('board');
  let board = existingBoard && await figma.getNodeByIdAsync(existingBoard);
  if (!board || board.type !== 'FRAME') {
    board = figma.createFrame();
    board.name = 'Moksha UI';
    board.layoutMode = 'HORIZONTAL';
    board.counterAxisSizingMode = 'AUTO';
    board.itemSpacing = 24;
    board.fills = [];
    for (const group of ['light','dark']) {
      const panel = figma.createFrame();
      board.appendChild(panel);
      panel.name = group;
      panel.layoutMode = 'VERTICAL';
      panel.counterAxisSizingMode = 'AUTO';
      panel.paddingLeft = panel.paddingRight = panel.paddingTop = panel.paddingBottom = 28;
      panel.setBoundVariable('itemSpacing', refs['layout/spacing/md']);
      panel.fills = paint(group, 'background');
      for (const [kind, label, bg, ink] of [
        ['Button / Primary','Continue','primary','textOnPrimary'],
        ['Button / Secondary','Review order','primarySubtle','text'],
        ['TextField','Email address','background','text'],
        ['Select','Select an account     ⌄','background','text'],
        ['ListItem','Savings account','surface','text'],
        ['Banner','Transfer scheduled','primarySubtle','text'],
      ]) {
        const node = figma.createComponent();
        panel.appendChild(node);
        node.name = 'Moksha / ' + group + ' / ' + kind;
        node.layoutMode = 'HORIZONTAL';
        node.primaryAxisSizingMode = 'FIXED';
        node.counterAxisSizingMode = 'FIXED';
        node.resize(300,44);
        node.counterAxisAlignItems = 'CENTER';
        node.primaryAxisAlignItems = kind.startsWith('Button') ? 'CENTER' : 'MIN';
        node.setBoundVariable('height', refs['layout/control/height']);
        node.setBoundVariable('paddingLeft', refs['layout/spacing/md']);
        node.setBoundVariable('paddingRight', refs['layout/spacing/md']);
        /** @type {VariableBindableNodeField[]} */
        const corners = ['topLeftRadius','topRightRadius','bottomLeftRadius','bottomRightRadius'];
        for (const corner of corners)
          node.setBoundVariable(corner, refs['layout/control/radius']);
        node.fills = paint(group, bg);
        if (bg === 'background') node.strokes = paint(group, 'border');
        const copy = figma.createText();
        node.appendChild(copy);
        copy.fontName = font;
        copy.characters = label;
        copy.setBoundVariable('fontSize', refs['layout/fontSize/md']);
        copy.fills = paint(group, ink);
      }
    }
    board.x = figma.viewport.center.x - board.width/2;
    board.y = figma.viewport.center.y - board.height/2;
    figma.root.setPluginData('board', board.id);
  }
  if (board.parent && board.parent.id === figma.currentPage.id) figma.viewport.scrollAndZoomIntoView([board]);
  return tokens.length + ' variables synced. The component kit is linked.';
}
figma.showUI(__html__, { width: 370, height: 430, themeColors: true });
figma.ui.onmessage = async text => {
  try { figma.ui.postMessage(await syncKit(text)); }
  catch (error) { figma.ui.postMessage(error.message || 'Check the theme JSON and try again.'); }
};
