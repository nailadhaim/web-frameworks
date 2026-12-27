import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import type { Potion, Recipe } from "../types";

const createRecipeHtml = (potion: Potion, recipe: Recipe) => {
  const reagents = recipe.reagents.map((reagent) => `<li>${reagent}</li>`).join("");
  const steps = recipe.steps.map((step) => `<li>${step}</li>`).join("");

  return `
    <html>
      <body style="font-family: Georgia, serif; padding: 40px; color: #261F3D; background: #F6F2FF;">
        <p style="color: #6B4FC8; font-weight: bold;">Stir &amp; Spell recipe card</p>
        <h1>${potion.drink_name}</h1>
        <p><i>Brewed as ${potion.name}. ${potion.flavour_text}</i></p>
        <p>Serves ${recipe.servings} · ${recipe.minutes} min</p>
        <h2>Reagents</h2>
        <ul>${reagents}</ul>
        <h2>Incantation</h2>
        <ol>${steps}</ol>
      </body>
    </html>
  `;
};

export const shareRecipePdf = async (potion: Potion, recipe: Recipe): Promise<string | null> => {
  if (!(await Sharing.isAvailableAsync())) {
    return "Sharing isn't available on this device.";
  }

  const html = createRecipeHtml(potion, recipe);
  const { base64 } = await Print.printToFileAsync({ html, base64: true });
  if (!base64) {
    return "Could not create the recipe card.";
  }

  const pdfFile = new File(Paths.cache, "recipe-" + potion.id + ".pdf");
  await pdfFile.write(base64, { encoding: "base64" });

  await Sharing.shareAsync(pdfFile.uri, {
    mimeType: "application/pdf",
    dialogTitle: "Share " + potion.drink_name,
    UTI: "com.adobe.pdf",
  });
  return null;
};
