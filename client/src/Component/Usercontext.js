import { createContext } from "react";

const UseContext = createContext({
    user: null,
    setUser: () => { }
});

export default UseContext;
