import { css } from "styled-components";

// Phones in portrait: most are 360 to 430 pixels wide.
export const mobile = (props) => {
  return css`
    @media only screen and (max-width: 600px) {
      ${props}
    }
  `;
};