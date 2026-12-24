import { useEffect, useState } from 'react';
import Showcase from './components/Showcase.jsx';
import { DEFAULT_MENU_ITEMS, loadMenuCatalog } from './data/menuCatalog.js';

export default function App() {
  const [items, setItems] = useState(DEFAULT_MENU_ITEMS);

  useEffect(() => {
    let live = true;
    loadMenuCatalog().then((rows) => { if (live) setItems(rows); });
    return () => { live = false; };
  }, []);

  return <Showcase items={items} />;
}
