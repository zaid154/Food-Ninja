import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { API_BASE_URL } from "../utils/Constants";
import { authFetch, getAuthToken } from "../utils/authClient";
import { replaceCart, setCartLoading } from "../utils/cartSlice";
import { readArrayStorage, removeStorage } from "../utils/storage";

const mergeCartItems = (serverItems, guestItems) => {
  const merged = new Map();
  for (const item of [...serverItems, ...guestItems]) {
    const portionSize = item.portionSize || (item.hasPortions ? "Full" : "");
    const key = `${item.id}:${portionSize}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity = Math.min(10, existing.quantity + (Number(item.quantity) || 1));
    } else {
      merged.set(key, { ...item, portionSize, quantity: Math.min(10, Number(item.quantity) || 1) });
    }
  }
  return [...merged.values()];
};

const toServerPayload = (items) =>
  items.map((item) => ({
    id: item.id,
    quantity: Math.min(10, Math.max(1, Number(item.quantity) || 1)),
    portionSize: item.portionSize || (item.hasPortions ? "Full" : ""),
  }));

const CartAccountSync = ({ user }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.item);
  const syncedUserIdRef = useRef(null);
  const skipNextSaveRef = useRef(false);
  const saveTimerRef = useRef(null);

  const userId = user?._id || user?.id || user?.email || null;

  useEffect(() => {
    if (!userId || !getAuthToken()) {
      syncedUserIdRef.current = null;
      dispatch(setCartLoading(false));
      return;
    }

    let isCancelled = false;
    dispatch(setCartLoading(true));
    const loadAccountCart = async () => {
      try {
        const res = await authFetch(`${API_BASE_URL}/users/cart`);
        const data = res.ok ? await res.json() : null;
        if (isCancelled || !data?.success) {
          if (!isCancelled) dispatch(setCartLoading(false));
          return;
        }

        const serverItems = Array.isArray(data.items) ? data.items : [];
        const guestItems = readArrayStorage("cart");
        const finalItems = guestItems.length > 0 ? mergeCartItems(serverItems, guestItems) : serverItems;

        if (guestItems.length > 0) {
          removeStorage("cart");
          await authFetch(`${API_BASE_URL}/users/cart`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: toServerPayload(finalItems) }),
          });
        }

        skipNextSaveRef.current = true;
        syncedUserIdRef.current = userId;
        dispatch(replaceCart(finalItems));
      } catch {
        syncedUserIdRef.current = userId;
        if (!isCancelled) dispatch(setCartLoading(false));
      }
    };

    loadAccountCart();
    return () => {
      isCancelled = true;
    };
  }, [userId, dispatch]);

  useEffect(() => {
    if (!userId || !getAuthToken()) return;
    if (syncedUserIdRef.current !== userId) return;

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      authFetch(`${API_BASE_URL}/users/cart`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: toServerPayload(cartItems) }),
      }).catch(() => {});
    }, 250);

    return () => clearTimeout(saveTimerRef.current);
  }, [cartItems, userId]);

  return null;
};

export default CartAccountSync;
