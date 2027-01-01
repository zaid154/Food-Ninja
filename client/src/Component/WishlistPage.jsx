import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearWishlist } from "../utils/wishlistSlice";
import DishCard from "./DishCard";
import { FN_EASE, StaggerGrid, StaggerItem, m } from "./MotionPrimitives";

const QUICK_CRAVINGS = [
    { name: "Biryani", sub: "Hyderabadi & Awadhi", img: "/home/col-biryani.webp", to: "/menu?category=Biryani" },
    { name: "Pizza", sub: "Stone-baked & cheesy", img: "/home/col-pizza.webp", to: "/menu?category=Pizza" },
    { name: "Tandoor & Kebabs", sub: "Charcoal-grilled platters", img: "/home/exp-tandoor.webp", to: "/menu?category=Tandoor%20%26%20Kebabs" },
    { name: "Street Food & Chaat", sub: "Spicy Delhi favorites", img: "/home/col-chaat.webp", to: "/menu?category=Street%20Food%20%26%20Chaat" },
];

const WishlistPage = () => {
    const wishlistItems = useSelector((store) => store.wishlist.item);
    const dispatch = useDispatch();

    if (wishlistItems.length === 0) {
        return (
            <section className="flex min-h-[calc(100dvh-110px)] items-center justify-center bg-[#fafafa] px-3 py-6 sm:px-6 sm:py-10">
                <m.div
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.35, ease: FN_EASE }}
                    className="mx-auto w-full max-w-4xl rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-8 shadow-sm"
                >
                    <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
                        <div className="flex flex-col items-center gap-4 sm:flex-row">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#fff5f6] text-[#E23744] ring-4 ring-red-50 fn-float-gentle">
                                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
                                </svg>
                            </div>
                            <div>
                                <span className="inline-block rounded-full border border-red-200 bg-[#fff5f6] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#E23744]">
                                    Saved Favorites
                                </span>
                                <h1 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
                                    Your Wishlist is Empty
                                </h1>
                                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                                    Tap the heart icon on any dish to save your go-to meals here for quick reordering.
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2.5">
                            <Link
                                to="/menu"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E23744] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 active:scale-95"
                            >
                                <span>Explore Menu</span>
                                <span aria-hidden="true">→</span>
                            </Link>
                            <Link
                                to="/menu?sort=rating"
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                            >
                                Top Rated
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-5">
                        <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Quick Cravings to Explore
                        </p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {QUICK_CRAVINGS.map((item) => (
                                <Link
                                    key={item.name}
                                    to={item.to}
                                    className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-2.5 transition hover:-translate-y-0.5 hover:border-red-200 hover:bg-white hover:shadow-sm"
                                >
                                    <img
                                        src={item.img}
                                        alt={item.name}
                                        className="h-11 w-11 shrink-0 rounded-xl object-cover"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-bold text-slate-900 group-hover:text-[#E23744]">
                                            {item.name}
                                        </p>
                                        <p className="truncate text-[10px] text-slate-500">{item.sub}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </m.div>
            </section>
        );
    }

    return (
        <section className="min-h-[85vh] bg-gray-50 px-4 py-8 md:px-6">
            <div className="mx-auto max-w-7xl">
                <div className="mb-6 flex items-center justify-between pb-4 border-b border-gray-200">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900">
                            My Favorites
                        </h1>
                        <p className="mt-0.5 text-xs text-gray-500">
                            {wishlistItems.length} {wishlistItems.length === 1 ? "dish" : "dishes"} saved in your wishlist
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => dispatch(clearWishlist())}
                        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 hover:border-red-200"
                    >
                        Clear All
                    </button>
                </div>

                <StaggerGrid immediate stagger={0.05} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {wishlistItems.map((item) => (
                        <StaggerItem key={item.id}>
                            <DishCard data={item} />
                        </StaggerItem>
                    ))}
                </StaggerGrid>
            </div>
        </section>
    );
};

export default WishlistPage;
