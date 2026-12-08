/* eslint linebreak-style: ["error", "unix"]*/
import type Decimal from "break_eternity.js";
import { Notation } from "./notation";
import { formatNumber } from "./utils";
// Import { layerMagFormatting} from "./utils";
// Import { formatMantissaWithExponent, formatMantissaBaseTen } from "./utils";

function formatStandard(exp: number, places: number): string {
  if (exp <= 3) return String(exp);
  const STANDARD_ABBREVIATIONS = ["K", "M", "B", "T", "Qa", "Qt", "Sx", "Sp", "Oc", "No"];

  const cutMant = (10 ** (exp % 3)).toFixed(places + 1);
  let numMant = Number(cutMant) * 10 ** (cutMant.length - 2);
  numMant = Math.round(numMant);
  numMant /= 10 ** (cutMant.length - 2);
  const str = numMant.toFixed(places);

  if (exp < 33) {
    return `${str} ${STANDARD_ABBREVIATIONS[Math.floor(exp / 3) - 1]}`;
  }

  return formatNumber(exp, places + 1, false);
}
export class StackedMixedScientificNotation extends Notation {
  public get name(): string {
    return "Stacked Mixed Scientific";
  }

  public get isSlog(): boolean {
    return false;
  }

  public formatLDecimal(value: Decimal, places: number): string {
    if (value.isNan()) return "NaN";
    if (!value.isFinite()) return `${value.sign === -1 ? "-" : ""}Infinity`;
    if (value.layer <= 4) {
      let str = "";
      str += "e".repeat(value.layer - 1);
      if (value.mag >= 1e9) {
        str += "e";
        return `${str}${formatStandard(Math.log10(value.mag), places)}`;
      }
      return `${str}${formatStandard(value.mag, places)}`;
    }
    let num = value.layer - 2;
    let str = "";
    if (value.mag >= 1e9) {
      num += 1;
      str = `${formatStandard(Math.log10(value.mag), places)}`;
    } else {
      str = `${formatStandard(value.mag, places)}`;
    }
    let numStr = "";
    if (num > 1000) {
      const logNum = Math.log10(num);
      numStr = formatStandard(logNum, 1 + places - logNum % 3);
    } else {
      numStr = `${num}`;
    }
    return `[e^${numStr}]e${str}`;
  }
}

// Public formatDecimal(value: Decimal, places: number, placesExponent: number): string {
//   return formatMantissaWithExponent(formatMantissaBaseTen, this.formatExponent.bind(this),
//     10, 1, (x, _) => formatMantissaBaseTen(x, 0)
//   )(value, places, placesExponent);
// }
//
