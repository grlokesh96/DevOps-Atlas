import { expect, it } from "vitest";
import { validContent } from "./content-validation";
it("validates create and patch payloads", () => { expect(validContent(null)).toBe(false); expect(validContent({type:"article",title:12,body:"text"})).toBe(false); expect(validContent({type:"article",title:"Title",body:"text"})).toBe(true); expect(validContent({tags:[1]},true)).toBe(false); expect(validContent({published:true},true)).toBe(true); });
