import { GeminiProvider } from './gemini.provider.js';
import type { AIProvider } from './types.js';

let activeProvider: AIProvider = new GeminiProvider();

export function getAIProvider(): AIProvider {
  return activeProvider;
}

export function setAIProviderForTesting(provider: AIProvider): void {
  activeProvider = provider;
}

export function resetAIProvider(): void {
  activeProvider = new GeminiProvider();
}
