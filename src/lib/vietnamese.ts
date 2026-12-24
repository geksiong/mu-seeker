/** Matches a word with letters that the site's fonts lack. Such a word is set whole in another font, not pieced together from two. */
export const vietnameseWord = /([\p{L}\p{M}]*[ĂăĐđĨĩŨũƠơƯư\u1EA0-\u1EF9][\p{L}\p{M}]*)/u;
