import { ExtensionContext, ExtensionPanelRegistration } from "@foxglove/studio";
import thumbnailPath from './assets/thumbnail.png';

import { initCommentPanel } from "./panel/comment";

// Extend the ExtensionPanelRegistration type to include description and thumbnail (Not Supported By Official Foxglove)
export interface ExtendedExtensionPanelRegistration extends ExtensionPanelRegistration {
  description?: string;
  thumbnail?: string;
}

// Example of an extended activate function using the extended type
export function activate(extensionContext: ExtensionContext): void {
  extensionContext.registerPanel({
    name: "Comment Panel",
    description: "Panel to allow operator to log information.",
    thumbnail: thumbnailPath,
    initPanel: initCommentPanel,
  } as ExtendedExtensionPanelRegistration);
}

