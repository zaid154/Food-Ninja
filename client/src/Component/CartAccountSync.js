import { useContext, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import UserContext from "./Usercontext";
import { authFetch } from "../utils/authClient";
import { API_BASE_URL } from "../utils/Constants";
import { replaceCart } from "../utils/cartSlice";

const itemKey = (item) => `${item.id}:${item.portionSize || (item.hasPortions ? "Full" : "")}`;
const cartPayload = (items) => items.map(({ id, portionSize, quantity }) => ({ id, portionSize, quantity }));

const mergeCartItems = (savedItems, accountItems) => {
  const merged = new Map();
  [...savedItems, ...accountItems].forEach((item) => {
    const key = itemKey(item);
    const previous = merged.get(key);
    merged.set(key, {
      ...(previous || {}),
      ...item,
      quantity: Math.min(10, Math.max(Number(previous?.quantity) || 0, Number(item.quantity) || 1)),
    });
  });
  return [...merged.values()];
};

const CartAccountSync = () => {
  const { user } = useContext(UserContext);
  const items = useSelector((state) => state.cart.item);
  const dispatch = useDispatch();
  const itemsRef = useRef(items);
  const [loadedUserId, setLoadedUserId] = useState("");

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    const userId = user?.id || user?._id;
    if (!userId) {
      setLoadedUserId("");
      return undefined;
    }

    let active = true;
    setLoadedUserId("");
    authFetch(`${API_BASE_URL}/users/cart`)
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        if (!active || !Array.isArray(data.items)) return;
        const merged = mergeCartItems(itemsRef.current, data.items);
        dispatch(replaceCart(merged));
        setLoadedUserId(String(userId));
        await authFetch(`${API_BASE_URL}/users/cart`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: cartPayload(merged) }),
        });
      })
      .catch(() => {});

    return () => { active = false; };
  }, [user?.id, user?._id, dispatch]);

  useEffect(() => {
    const userId = user?.id || user?._id;
    if (!userId || loadedUserId !== String(userId)) return undefined;

    const timer = setTimeout(() => {
      authFetch(`${API_BASE_URL}/users/cart`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cartPayload(items) }),
      }).catch(() => {});
    }, 350);

    return () => clearTimeout(timer);
  }, [items, loadedUserId, user?.id, user?._id]);

  return null;
};

export default CartAccountSync;
