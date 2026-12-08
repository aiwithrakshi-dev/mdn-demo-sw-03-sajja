/*!
 * Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */
import { describe, expect, it } from "vitest";
import { escapeCsvCell, extractSuggestions, feedItemAllowed, scoreProduct } from "./domain";

describe("Sajja catalog domain", () => {
  it("scores missing offers and images as blocking", () => {
    const result = scoreProduct({ title: "A short title", description: "Imported description", price: null, stock: 0, image: null, category: "apparel", variants: [{ sku: "SKU-1", price: null, stock: 0, image: null }] });
    expect(result.blocking).toBe(true);
    expect(result.checks.find(check => check.key === "offer")?.status).toBe("blocking");
    expect(feedItemAllowed({ price: null, stock: 0, image: null, category: "apparel", variants: [] })).toBe(false);
  });

  it("only extracts evidence-backed attributes and never origin or legal declarations", () => {
    const suggestions = extractSuggestions("Pure cotton indigo ikat kurta, size M; made in India", "apparel");
    expect(suggestions.map(suggestion => suggestion.field)).toEqual(expect.arrayContaining(["material", "color", "pattern", "size"]));
    expect(suggestions.some(suggestion => suggestion.field === "origin")).toBe(false);
    expect(suggestions.some(suggestion => /declaration|maker|address/i.test(suggestion.field))).toBe(false);
  });

  it("extracts quantity only for packaged food", () => {
    expect(extractSuggestions("Arabica coffee 250 g", "packaged-food").some(suggestion => suggestion.field === "quantity")).toBe(true);
    expect(extractSuggestions("Cotton 250 g", "apparel").some(suggestion => suggestion.field === "quantity")).toBe(false);
  });

  it("escapes spreadsheet formulas in CSV output", () => {
    expect(escapeCsvCell("=HYPERLINK(\"https://example.test\")")).toBe(`"'=HYPERLINK(""https://example.test"")"`);
    expect(escapeCsvCell("hello, world")).toBe('"hello, world"');
  });
});
