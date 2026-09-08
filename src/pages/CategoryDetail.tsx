import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Search, ArrowLeft } from 'lucide-react';
import PageBanner from '../components/PageBanner';
import { products as fallbackProducts } from '../data/siteData';
import { DealsForeverApi } from '../services/api';
import { isItemActive } from '../utils/baseUrl';

const getFullImageUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) return path;

  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'https://mydealforever.com/api';
  const baseApiUrl = apiUrl.replace(/\/api\/api\/?$/, '/api');
  return `${baseApiUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
};

const defaultCategories = [
  { categoryId: 13, categoryName: "Men's Fashion", priority: 4 },
  { categoryId: 11, categoryName: "Books", priority: 3 },
  { categoryId: 10, categoryName: "Home Care", priority: 2 },
  { categoryId: 3, categoryName: "Personal Care", priority: 1 },
];

export default function CategoryDetail() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(slug);
  const [categoriesList, setCategoriesList] = useState<any[]>(defaultCategories);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveCategory(slug);
  }, [slug]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [categoriesRes, productsRes] = await Promise.allSettled([
          DealsForeverApi.getAllCategories(),
          DealsForeverApi.getAllProducts(),
        ]);

        const catData = categoriesRes.status === 'fulfilled' ? categoriesRes.value : null;
        const prodData = productsRes.status === 'fulfilled' ? productsRes.value : null;

        const catItems = Array.isArray(catData)
          ? catData
          : catData && Array.isArray(catData.items)
          ? catData.items
          : [];

        if (catItems.length > 0) {
          const activeCats = catItems
            .filter(isItemActive)
            .sort((a: any, b: any) => (a.priority ?? 0) - (b.priority ?? 0));
          setCategoriesList(activeCats);
        }

        const prodItems = Array.isArray(prodData)
          ? prodData
          : prodData && Array.isArray(prodData.items)
          ? prodData.items
          : [];

        if (prodItems.length > 0) {
          const activeProducts = prodItems.filter(isItemActive);
          setProductsList(activeProducts);
        } else {
          setProductsList(fallbackProducts);
        }
      } catch (err) {
        console.error('Failed to load category detail data:', err);
        setProductsList(fallbackProducts);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const categoryTabs = [
    { label: 'All', slug: '' },
    ...categoriesList.map((c: any) => ({
      label: c.categoryName,
      slug: c.categoryName.toLowerCase().trim().replace(/\s+/g, '-'),
      id: c.categoryId,
    })),
  ];

  const matchedCategory = categoriesList.find(
    (c: any) => c.categoryName?.toLowerCase().trim().replace(/\s+/g, '-') === activeCategory
  );

  const meta = matchedCategory
    ? {
        title: matchedCategory.categoryName,
        subtitle: matchedCategory.description?.trim() || 'Explore products in this category',
      }
    : {
        title: 'All Categories',
        subtitle: 'Explore our complete range of products',
      };

  const filtered = productsList.filter((p: any) => {
    const pTitle = p.productName || p.name || '';
    const matchSearch = pTitle.toLowerCase().includes(search.toLowerCase());

    if (activeCategory === '') {
      return matchSearch;
    }

    const matchesId = matchedCategory && p.categoryId === matchedCategory.categoryId;
    const productCatSlug = (p.category || p.categoryName || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-');
    const matchesSlug = productCatSlug === activeCategory;

    return (matchesId || matchesSlug) && matchSearch;
  });

  const handleTabClick = (tabSlug: string) => {
    setActiveCategory(tabSlug);
    if (tabSlug === '') {
      navigate('/categories');
    } else {
      navigate(`/categories/${tabSlug}`);
    }
  };

  return (
    <div>
      <PageBanner
        title={meta.title}
        subtitle={meta.subtitle}
        breadcrumbs={[{ label: 'Categories', path: '/categories' }, { label: meta.title }]}
      />

      <section className="section-padding bg-white">
        <div className="container-custom">
          {/* Filters */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8 pr-4">
            {/* Horizontal scrollable filter tabs on mobile, with "All" pinned while scrolling */}
            <div className="flex gap-3 overflow-x-auto pb-1 w-full md:w-auto md:flex-wrap md:overflow-visible                [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categoryTabs.map((tab, idx) => (
                    <div
                      key={tab.label}
                      className={idx === 0 ? 'sticky left-0 z-10 bg-white pr-3 pl-3 md:static md:bg-transparent md:pr-0 flex-shrink-0' : 'flex-shrink-0'}
                    >
                      <button
                        onClick={() => handleTabClick(tab.slug)}
                        className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${
                          activeCategory === tab.slug
                            ? 'bg-[#aa8453] text-white'
                            : 'bg-[#faf8f5] text-[#555] hover:bg-[#f0e9df]'
                        }`}
                      >
                        {tab.label}
                      </button>
    </div>
  ))}
</div>
            <div className="relative w-full md:w-auto">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888]" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#aa8453] focus:outline-none transition-colors w-full md:w-64"
              />
            </div>
          </div>

          {/* Products Grid with Flip Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6">
            {filtered.map((product, idx) => {
              const pImg = product.imagePath ? getFullImageUrl(product.imagePath) : (product.image || 'https://images.pexels.com/photos/4040752/pexels-photo-4040752.jpeg?auto=compress&cs=tinysrgb&w=600');
              const pName = product.productName || product.name || 'Product';
              const pCategory = product.categoryName || product.category || '';
              const pPrice = product.mrp ?? product.price ?? 0;
              const pNetContent = product.netContent || product.netWeight || product.quantity || '';
              const pBrand = product.brandName || product.brand || 'Deal Forever';
              const pDesc = product.description || '';

              return (
                <div key={product.productId || product.id || idx} className="flip-card h-[320px] xs:h-[360px] sm:h-[420px] md:h-[460px] lg:h-[500px] xl:h-[520px]">
                  <div className="flip-card-inner relative w-full h-full">
                    {/* Front */}
                    <div className="flip-card-front absolute inset-0 bg-white rounded-xl shadow-md overflow-hidden">
                      <div className="w-full h-40 xs:h-48 sm:h-56 md:h-64 lg:h-72 xl:h-80 overflow-hidden">
                        <img src={pImg} alt={pName} className="w-full h-full object-cover object-center" />
                      </div>
                      <div className="p-3 sm:p-4 pt-4 sm:pt-6 md:pt-8 flex flex-col gap-1">
                        <h3 className="font-semibold text-[#aa8453] text-xs sm:text-sm line-clamp-2">{pName}</h3>
                        {pCategory && <p className="text-xs text-[#888]">{pCategory}</p>}
                        <div className="flex-col items-center justify-between mt-2">
                          <p className="text-xs sm:text-sm font-semibold text-[#191717]">MRP ₹ {pPrice}.00 incl. of all taxes</p>
                          {pNetContent && <p className="text-xs text-[#888] bg-gray-100 px-2 py-0.5 rounded-full w-fit">Net Content : {pNetContent}</p>}
                        </div>
                      </div>
                    </div>
                    {/* Back */}
                    <div className="flip-card-back absolute inset-0 bg-[#aa8453] rounded-xl shadow-md p-4 sm:p-6 flex flex-col text-white">
                      <p className="text-xs font-semibold uppercase tracking-wider mb-2 text-white/70">{pBrand}</p>
                      <h3 className="font-bold text-base sm:text-lg mb-3">{pName}</h3>
                      <p className="text-sm text-white/80 mb-4 leading-relaxed">{pDesc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-[#888] text-lg">No products found matching your criteria.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}