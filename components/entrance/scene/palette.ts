/**
 * Scene colours. The room is a bright studio (§13.2): pale wall and floor, so
 * that shadows and contact darkening are visible — that is most of what makes
 * a render read as real. The furniture models bring their own textures; these
 * are for the room and for the objects built in code.
 */
export const INK = {
  /** Clear colour and fog; hides where the floor and wall planes end. */
  backdrop: "#c0c3bf",
  floor: "#aeb1ad",
  wall: "#c6c9c5",
  baseboard: "#d9dbd7",
  /** Monitor, keyboard and mouse plastic. */
  body: "#151716",
  keycap: "#242726",
  metal: "#3a3d3c",
  leather: "#171918",
  cuff: "#2c302e",
  lace: "#e9e6dc",
  paper: "#e4dfd2",
  /** The one brand colour, from app/globals.css `--accent`. */
  accent: "#5ed29c",
  /** The site's own background, shown on the glass before the site fades in. */
  bg: "#070b0a",
} as const;
