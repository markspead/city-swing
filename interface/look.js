/* Whipline: everything about how the interface looks, in one place. Swap this file (or change values in it) for a new look;
   ui.js holds where things are and what they do. Pictures are named here too, and live in assets/. */
(function (g) {
  'use strict';
  /* ---------- the nine areas: colors belong to the package, rows are the places inside it ---------- */
  const AREAS = [
    { id: 'city', name: 'City', rows: ['District and plunge', 'Storm drain and tunnel', 'Rooftops'], field: '#f0b83a', paper: '#efe2c4', ink: '#23344a', spot: '#d2432b', on: '#fff3dc', low: '#d99c25', sky: '#f3cf86' },
    { id: 'canyon', name: 'Canyon', rows: ['Open canyon', 'River gorge', 'Rock arches'], field: '#ef9a34', paper: '#f2dfba', ink: '#4a1d17', spot: '#b8391f', on: '#fff3dc', low: '#d57f22', sky: '#f2b878' },
    { id: 'mountains', name: 'Mountains', rows: ['Ridge above the clouds', 'Ski slope', 'Cable car valley'], field: '#9cc4dc', paper: '#f6f1e6', ink: '#17263d', spot: '#1f4e8c', on: '#ffffff', low: '#82aecb', sky: '#b5d2de' },
    { id: 'jungle', name: 'Jungle', rows: ['Treetops', 'Waterfall river', 'Inside the temple'], field: '#1f6b43', paper: '#f0e6c4', ink: '#15301f', spot: '#c07d12', on: '#fff6dc', low: '#175536', sky: '#a9cfa4' },
    { id: 'ice', name: 'Ice caves', rows: ['Ice halls', 'Cave stream', 'Shaft to daylight'], field: '#86cbdb', paper: '#eef6f7', ink: '#143a56', spot: '#1a78a6', on: '#ffffff', low: '#6bb6c9', sky: '#a9dbe4' },
    { id: 'shipyard', name: 'Shipyard', rows: ['Docks and cranes', 'Container stacks', 'Ships in the harbor'], field: '#2d6379', paper: '#f3e7cd', ink: '#17324f', spot: '#c5352c', on: '#fff3dc', low: '#235063', sky: '#a9cdd0' },
    { id: 'buried', name: 'Buried city', rows: ['Dunes and ribs', 'Sunken city', 'Temple underneath'], field: '#5a2550', paper: '#f4e3b8', ink: '#38162f', spot: '#b06a12', on: '#fff3dc', low: '#481c40', sky: '#cf9fb4' },
    { id: 'atlantis', name: 'Atlantis', rows: ['Coral ruins', 'Sunken ships', 'Deep trench'], field: '#0f6f78', paper: '#f1ead2', ink: '#0b2f3f', spot: '#c94a2c', on: '#fff3dc', low: '#0b5b63', sky: '#9fd3cb' },
    { id: 'steam', name: 'Steamworks', rows: ['Airship docks', 'Gear works', 'Clockwork tower'], field: '#3a2a25', paper: '#efdcb2', ink: '#2a1f1c', spot: '#8f2f2a', on: '#fff3dc', low: '#2b1e1a', sky: '#d9bf94' }
  ];
  const INKS = ['#c6f21a', '#ffc62e', '#ff7a1f', '#d2432b', '#ff3d8f', '#6b2d6b', '#2b3f9c', '#2d8fb8', '#1f6b5a', '#8a5a2c', '#23222b', '#fff4dc'];

  /* ---------- how each art style prints ---------- */
  const THEMES = {
    cardboard: { name: 'Cardboard', big: 'Parcel', small: 'Label', grain: 'grain', grainA: .5, corner: 2, edge: 'perf', cut: '#fff6e2', ink: '#2b201a', red: '#d2432b', yel: '#f0b83a', teal: '#2f7280', kraft: '#dcae70', press: 'in' },
    concrete: { name: 'Concrete', big: 'Stencil', small: 'Label', grain: 'grain', grainA: .75, corner: 0, edge: 'bolt', cut: '#efe9dd', ink: '#26231f', red: '#b8321c', yel: '#c9b48a', teal: '#5e6a68', kraft: '#a89c8a', press: 'in', upper: true, mono: ['#a2978a', '#d5ccbd', '#26231f', '#b8321c'] },
    giants: { name: 'Stone giants', big: 'Carved', small: 'Label', grain: 'grain', grainA: .6, corner: 10, edge: 'bead', cut: '#fff6df', ink: '#1d2a20', red: '#a85a14', yel: '#e9a92c', teal: '#48664f', kraft: '#bdb79f', press: 'in', mono: ['#54705a', '#e6dfc8', '#1d2a20', '#b8691a'] },
    lamplit: { name: 'Lamplit', big: 'Shop', small: 'Label', grain: 'grain', grainA: .5, corner: 5, edge: 'line', cut: '#ffe6bd', ink: '#10272c', red: '#b4631b', yel: '#ffb24d', teal: '#1d444b', kraft: '#ae8a55', press: 'in', mono: ['#143138', '#f0d9ad', '#10272c', '#a8571a'] },
    habitat: { name: 'Space habitat', big: 'Cargo', small: 'Label', grain: '', grainA: 0, corner: 12, edge: 'none', cut: '#ffffff', ink: '#10294a', red: '#e8590f', yel: '#ffb35c', teal: '#2a5688', kraft: '#c7d3de', press: 'in', mono: ['#3e6da1', '#f4f7fa', '#10294a', '#e8590f'] }
  };

  // a rope: two colors (the strand and the turn that wraps round it), what hangs on it, and what opens it: every star of an area, or beating the developer. The plain one is everybody's
  const ROPES = [
    { id: 'string', name: 'Plain string', c: ['#e6d6b4', '#c9b48a'] },
    { id: 'city', name: 'String of lights', area: 0, c: ['#3a2c24', '#5a463a'], r: 0.024, bit: 'bulb', b: '#ffd873' },
    { id: 'desert', name: 'Lasso', area: 1, c: ['#b06c3c', '#6b3a20'], r: 0.055, bit: 'plait', b: '#d08a52' },
    { id: 'mountains', name: 'Climbing rope', area: 2, c: ['#2f8f96', '#f6ecd2'], r: 0.055, bit: 'hook', b: '#d9772c' },
    { id: 'jungle', name: 'Vine', area: 3, c: ['#6f4a30', '#4f8a4a'], r: 0.05, bit: 'leaf', b: '#5fa552' },
    { id: 'ice', name: 'Icicles', area: 4, c: ['#3f93c4', '#e2f3f6'], r: 0.036, bit: 'spike', b: '#dff2f8' },
    { id: 'shipyard', name: 'Chain', area: 5, c: ['#59646e', '#454f58'], r: 0.028, bit: 'link', b: '#8b98a3' },
    { id: 'dunes', name: 'Wooden beads', area: 6, c: ['#efe2c2', '#c9a878'], r: 0.028, bit: 'bead', b: '#c0793a' },
    { id: 'atlantis', name: 'Pearls', area: 7, c: ['#2f9aa6', '#f7f0ea'], r: 0.024, bit: 'bead', b: '#fbf5ee' },
    { id: 'steam', name: 'Spring', area: 8, c: ['#6d4a16', '#8a5f1e'], r: 0.03, bit: 'coil', b: '#d6a03c' },
    { id: 'thin', name: 'Orange twine', beat: true, c: ['#ef7f22', '#1d2f55'], r: 0.034, thin: .7 }];
  // the main menu. The game's name stands here and nowhere else: text for fallbacks, picture for the card letters (source/blender/parts.py makes it again for another name)
  const HOME = { name: { text: 'Whipline', picture: 'name', shape: 470 / 1500, top: .3013, base: .7427, tail: [.4592, .8353] }, // tail: where the rope leaves the lettering
    paper: '#f4efe4', strip: '#efe2c4', tint: .42, button: 'chunky' }; // button: 'chunky' matches the name, 'plain' is the quiet type
  const FONTS = { Parcel: 'parcel', Label: 'label', Stencil: 'stencil', Carved: 'carved', Shop: 'shop', Cargo: 'cargo' };
  const PICTURES = { home: ['name', 'slab'], under: a => 'under-' + a, pack: a => 'pack-' + a, label: a => 'label-' + a, fit: a => 'fit-' + a, marks: ['gold', 'silver', 'bronze', 'star'], paper: 'grain' };
  g.CitySwingLook = { AREAS, INKS, THEMES, ROPES, HOME, FONTS, PICTURES };
})(typeof window !== 'undefined' ? window : globalThis);
