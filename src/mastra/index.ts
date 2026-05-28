
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { DuckDBStore } from "@mastra/duckdb";
import { MastraCompositeStore } from '@mastra/core/storage';
import { Observability, MastraStorageExporter, MastraPlatformExporter, SensitiveDataFilter } from '@mastra/observability';
import { weatherWorkflow } from './workflows/weather-workflow';
import { weatherAgent } from './agents/weather-agent';
import { essayReviewAgent } from './agents/essay-review-agent';
import { carPurchasePricingAgent } from './agents/car-purchase-pricing-agent';
import { carRecommendationAgent } from './agents/car-recommendation-agent';
import { cardSpendingAgent } from './agents/card-spending-agent';
import { mathTutorAgent } from './agents/math-tutor-agent';
import { portugueseTutorAgent } from './agents/portuguese-tutor-agent';
import { chemistryTutorAgent } from './agents/chemistry-tutor-agent';
import { biologyTutorAgent } from './agents/biology-tutor-agent';
import { historyTutorAgent } from './agents/history-tutor-agent';
import { geographyTutorAgent } from './agents/geography-tutor-agent';
import { physicsTutorAgent } from './agents/physics-tutor-agent';
import { scienceTutorAgent } from './agents/science-tutor-agent';
import { toolCallAppropriatenessScorer, completenessScorer, translationScorer } from './scorers/weather-scorer';

export const mastra = new Mastra({
  workflows: { weatherWorkflow },
  agents: {
    weatherAgent,
    essayReviewAgent,
    carPurchasePricingAgent,
    carRecommendationAgent,
    cardSpendingAgent,
    mathTutorAgent,
    portugueseTutorAgent,
    chemistryTutorAgent,
    biologyTutorAgent,
    historyTutorAgent,
    geographyTutorAgent,
    physicsTutorAgent,
    scienceTutorAgent,
  },
  scorers: { toolCallAppropriatenessScorer, completenessScorer, translationScorer },
  storage: new MastraCompositeStore({
    id: 'composite-storage',
    default: new LibSQLStore({
      id: "mastra-storage",
      url: "file:./mastra.db",
    }),
    domains: {
      observability: await new DuckDBStore().getStore('observability'),
    }
  }),
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters: [
          new MastraStorageExporter(), // Persists observability events to Mastra Storage
          new MastraPlatformExporter(), // Sends observability events to Mastra Platform (if MASTRA_PLATFORM_ACCESS_TOKEN is set)
        ],
        spanOutputProcessors: [
          new SensitiveDataFilter(), // Redacts sensitive data like passwords, tokens, keys
        ],
      },
    },
  }),
});
