// foods.js – kuratierte Offline-Liste ganzer Lebensmittel (kein API, kein Tracking)
// Zwei Mengenformen: Gramm und haushaltsübliche Menge. Keine Nährwertzahlen.
// Einfache Schnellauswahl für das Essens-Log. Tiefe: docs/NUTRITION.md.
window.FF_FOODS = [
  { id:'haferflocken', name:{de:'Haferflocken',en:'Oats',es:'Avena'}, g:60, hh:{de:'1 Tasse',en:'1 cup',es:'1 taza'} },
  { id:'naturjoghurt', name:{de:'Naturjoghurt',en:'Plain yoghurt',es:'Yogur natural'}, g:150, hh:{de:'1 Becher',en:'1 pot',es:'1 vaso'} },
  { id:'banane', name:{de:'Banane',en:'Banana',es:'Plátano'}, g:120, hh:{de:'1 Stück',en:'1 banana',es:'1 plátano'} },
  { id:'ei', name:{de:'Ei',en:'Egg',es:'Huevo'}, g:60, hh:{de:'1 Stück',en:'1 egg',es:'1 huevo'} },
  { id:'vollkornbrot', name:{de:'Vollkornbrot',en:'Wholegrain bread',es:'Pan integral'}, g:40, hh:{de:'1 Scheibe',en:'1 slice',es:'1 rebanada'} },
  { id:'avocado', name:{de:'Avocado',en:'Avocado',es:'Aguacate'}, g:100, hh:{de:'½ Stück',en:'½ avocado',es:'½ aguacate'} },
  { id:'linsen', name:{de:'Linsen',en:'Lentils',es:'Lentejas'}, g:150, hh:{de:'1 Tasse gekocht',en:'1 cup cooked',es:'1 taza cocida'} },
  { id:'quinoa', name:{de:'Quinoa',en:'Quinoa',es:'Quinoa'}, g:150, hh:{de:'1 Tasse gekocht',en:'1 cup cooked',es:'1 taza cocida'} },
  { id:'braunreis', name:{de:'Braunreis',en:'Brown rice',es:'Arroz integral'}, g:150, hh:{de:'1 Tasse gekocht',en:'1 cup cooked',es:'1 taza cocida'} },
  { id:'haehnchen', name:{de:'Hähnchen',en:'Chicken',es:'Pollo'}, g:120, hh:{de:'1 Handfläche',en:'1 palm',es:'1 palma'} },
  { id:'lachs', name:{de:'Lachs',en:'Salmon',es:'Salmón'}, g:120, hh:{de:'1 Stück',en:'1 fillet',es:'1 filete'} },
  { id:'tofu', name:{de:'Tofu',en:'Tofu',es:'Tofu'}, g:100, hh:{de:'1 Handfläche',en:'1 palm',es:'1 palma'} },
  { id:'brokkoli', name:{de:'Brokkoli',en:'Broccoli',es:'Brócoli'}, g:150, hh:{de:'1 Handvoll',en:'1 handful',es:'1 puñado'} },
  { id:'spinat', name:{de:'Spinat',en:'Spinach',es:'Espinacas'}, g:100, hh:{de:'1 Handvoll',en:'1 handful',es:'1 puñado'} },
  { id:'karotten', name:{de:'Karotten',en:'Carrots',es:'Zanahorias'}, g:100, hh:{de:'1 Stange',en:'1 carrot',es:'1 zanahoria'} },
  { id:'tomaten', name:{de:'Tomaten',en:'Tomatoes',es:'Tomates'}, g:120, hh:{de:'1 Stück',en:'1 tomato',es:'1 tomate'} },
  { id:'mandeln', name:{de:'Mandeln',en:'Almonds',es:'Almendras'}, g:30, hh:{de:'1 Handvoll',en:'1 handful',es:'1 puñado'} },
  { id:'olivenoel', name:{de:'Olivenöl',en:'Olive oil',es:'Aceite de oliva'}, g:10, hh:{de:'1 EL',en:'1 tbsp',es:'1 cucharada'} },
  { id:'wasser', name:{de:'Wasser',en:'Water',es:'Agua'}, g:250, hh:{de:'1 Glas',en:'1 glass',es:'1 vaso'} },
  { id:'kaffee', name:{de:'Kaffee',en:'Coffee',es:'Café'}, g:200, hh:{de:'1 Tasse',en:'1 cup',es:'1 taza'} },
  { id:'kraeutertee', name:{de:'Kräutertee',en:'Herbal tea',es:'Té de hierbas'}, g:250, hh:{de:'1 Tasse',en:'1 cup',es:'1 taza'} },
  { id:'milch', name:{de:'Milch',en:'Milk',es:'Leche'}, g:200, hh:{de:'1 Glas',en:'1 glass',es:'1 vaso'} },
  { id:'beeren', name:{de:'Beeren',en:'Berries',es:'Bayas'}, g:100, hh:{de:'1 Handvoll',en:'1 handful',es:'1 puñado'} },
  { id:'kartoffeln', name:{de:'Kartoffeln',en:'Potatoes',es:'Patatas'}, g:150, hh:{de:'1 Stück',en:'1 potato',es:'1 patata'} }
];
