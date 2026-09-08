import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3x3 as Grid3X3, Layers, ShoppingBag, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { DealsForeverApi } from '../services/api';
import { isItemActive } from '../utils/baseUrl';

const bottomNavItems = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Brand', path: '/brands', icon: Layers },
  { label: 'Categories', path: '/categories', icon: Grid3X3 },
  { label: 'Shopping', path: '/shop', icon: ShoppingBag },
  { label: 'My Account', path: '#', icon: User },
];

const fallbackBrandList = ['NOORU', 'Assura', 'Atulya', 'Orianna', 'sanskriti'];
const fallbackCategoryList = ["Men's Fashion", 'Books', 'Home Care', 'Personal Care'];

export default function MobileBottomNav() {
  const location = useLocation();
  const [activeSheet, setActiveSheet] = useState<'brand' | 'category' | null>(null);
  const [categories, setCategories] = useState<string[]>(fallbackCategoryList);
  const [brands, setBrands] = useState<string[]>(fallbackBrandList);

  useEffect(() => {
    const fetchNavItems = async () => {
      try {
        const [catRes, brandRes] = await Promise.allSettled([
          DealsForeverApi.getAllCategories(),
          DealsForeverApi.getAllOurBrands({ PageSize: 100 }),
        ]);

        if (catRes.status === 'fulfilled' && catRes.value) {
          const items = Array.isArray(catRes.value) ? catRes.value : (catRes.value.items || []);
          if (items.length > 0) {
            const activeCats = items
              .filter(isItemActive)
              .sort((a: any, b: any) => (a.priority ?? 0) - (b.priority ?? 0))
              .map((c: any) => c.categoryName);
            if (activeCats.length > 0) setCategories(activeCats);
          }
        }

        if (brandRes.status === 'fulfilled' && brandRes.value) {
          const items = Array.isArray(brandRes.value) ? brandRes.value : (brandRes.value.items || []);
          if (items.length > 0) {
            const activeBrands = items
              .filter(isItemActive)
              .sort((a: any, b: any) => (a.priority ?? a.displayOrder ?? 0) - (b.priority ?? b.displayOrder ?? 0))
              .map((b: any) => b.ourBrandName);
            if (activeBrands.length > 0) setBrands(activeBrands);
          }
        }
      } catch (e) {
        // use fallback
      }
    };

    fetchNavItems();
  }, []);

  const handleNavClick = (item: typeof bottomNavItems[0]) => {
    if (item.label === 'Brand') {
      setActiveSheet(activeSheet === 'brand' ? null : 'brand');
    } else if (item.label === 'Categories') {
      setActiveSheet(activeSheet === 'category' ? null : 'category');
    } else if (item.label === 'My Account') {
      // handled by auth modal in header
    } else {
      setActiveSheet(null);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Bottom Nav - Mobile Only */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30 lg:hidden">
        <div className="flex items-center justify-around py-2">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const active = item.path !== '#' && isActive(item.path);
            return (
              <Link
                key={item.label}
                to={item.path === '#' ? '#' : item.path}
                onClick={(e) => {
                  if (item.path === '#') {
                    e.preventDefault();
                    handleNavClick(item);
                  } else if (item.label === 'Brand' || item.label === 'Categories') {
                    handleNavClick(item);
                  }
                }}
                className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors ${
                  active ? 'text-[#aa8453]' : 'text-[#888]'
                }`}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Sheet Overlay */}
      {activeSheet && (
        <div className="bottom-sheet-overlay lg:hidden" onClick={() => setActiveSheet(null)} />
      )}

      {/* Brand Bottom Sheet */}
      <div className={`bottom-sheet lg:hidden max-h-[60vh] ${activeSheet === 'brand' ? 'open' : ''}`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#191717]">Our Brands</h3>
            <button onClick={() => setActiveSheet(null)} className="text-[#888] hover:text-[#191717]">
              &#10005;
            </button>
          </div>
          <div className="space-y-2">
            {brands.map((brand) => (
              <Link
                key={brand}
                to={`/brands?brand=${brand.toLowerCase()}`}
                onClick={() => setActiveSheet(null)}
                className="block px-4 py-3 bg-[#faf8f5] rounded-lg text-sm font-medium text-[#555] hover:text-[#aa8453] hover:bg-[#f5f3ef] transition-colors"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Category Bottom Sheet */}
      <div className={`bottom-sheet lg:hidden max-h-[60vh] ${activeSheet === 'category' ? 'open' : ''}`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#191717]">Categories</h3>
            <button onClick={() => setActiveSheet(null)} className="text-[#888] hover:text-[#191717]">
              &#10005;
            </button>
          </div>
          <div className="space-y-2">
            {categories.map((cat) => (
              <Link
                key={cat}
                to={`/categories/${cat.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setActiveSheet(null)}
                className="block px-4 py-3 bg-[#faf8f5] rounded-lg text-sm font-medium text-[#555] hover:text-[#aa8453] hover:bg-[#f5f3ef] transition-colors"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}