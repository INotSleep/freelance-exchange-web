import { createContext, useContext } from "react";

// "<list>:<row key>" of the table row whose actions are rendered,
// DeleteButton hides the row by it until the DELETE request is done
export const RowKeyContext = createContext("");

export const useRowKey = (): string => useContext(RowKeyContext);
