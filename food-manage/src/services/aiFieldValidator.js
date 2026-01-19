/**
 * AI Field Validator - Frontend Utility
 * Validates API responses have required AI fields
 * Logs missing fields to console before rendering
 */

const REQUIRED_AI_FIELDS = [
  'priority',
  'priorityReason',
  'spoilageRisk',
  'remainingHours',
  'estimatedDeliveryTime'
];

/**
 * Validates a single task/donation for required AI fields
 * @param {Object} task - Task object from API
 * @param {string} taskId - ID for logging
 * @returns {Object} - { isValid, missingFields }
 */
export const validateTaskAIFields = (task, taskId = 'Unknown') => {
  const missingFields = [];

  for (const field of REQUIRED_AI_FIELDS) {
    if (task[field] === undefined || task[field] === null || task[field] === '') {
      missingFields.push(field);
    }
  }

  if (missingFields.length > 0) {
    console.warn(
      `[Frontend AI Validation] Task ${taskId} missing fields:`,
      missingFields,
      'Task object:',
      task
    );
  }

  return {
    isValid: missingFields.length === 0,
    missingFields,
    taskId
  };
};

/**
 * Validates array of tasks before rendering
 * @param {Array} tasks - Array of tasks from API
 * @param {string} context - Context label for logging
 * @returns {Object} - { allValid, invalidTasks }
 */
export const validateTasksBeforeRender = (tasks, context = 'Unknown') => {
  console.log(`[Frontend AI Validation] Validating ${tasks.length} tasks from ${context} before render`);

  const validationResults = tasks.map((task, index) => ({
    ...validateTaskAIFields(task, task._id || `index_${index}`),
    taskIndex: index
  }));

  const invalidTasks = validationResults.filter(r => !r.isValid);

  if (invalidTasks.length > 0) {
    console.error(
      `[Frontend AI Validation] FAILED: ${invalidTasks.length}/${tasks.length} tasks have missing AI fields`,
      invalidTasks
    );
  } else {
    console.log(
      `[Frontend AI Validation] SUCCESS: All ${tasks.length} tasks have required AI fields`
    );
  }

  return {
    allValid: invalidTasks.length === 0,
    invalidTasks,
    totalValidated: tasks.length,
    context
  };
};

/**
 * Enriches task with defaults if AI fields are missing
 * @param {Object} task - Task to enrich
 * @returns {Object} - Enriched task
 */
export const enrichTaskWithDefaults = (task) => {
  const enriched = { ...task };

  if (!enriched.priority) {
    console.warn(`[Frontend AI Enrichment] Using default priority for ${enriched._id}`);
    enriched.priority = 'Low';
  }

  if (!enriched.priorityReason) {
    console.warn(`[Frontend AI Enrichment] Using default priorityReason for ${enriched._id}`);
    enriched.priorityReason = 'Standard priority assessment';
  }

  if (!enriched.spoilageRisk) {
    console.warn(`[Frontend AI Enrichment] Using default spoilageRisk for ${enriched._id}`);
    enriched.spoilageRisk = 'Medium';
  }

  if (!enriched.remainingHours && enriched.remainingHours !== 0) {
    console.warn(`[Frontend AI Enrichment] Using default remainingHours for ${enriched._id}`);
    enriched.remainingHours = 24;
  }

  if (!enriched.estimatedDeliveryTime) {
    console.warn(`[Frontend AI Enrichment] Using default estimatedDeliveryTime for ${enriched._id}`);
    enriched.estimatedDeliveryTime = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  }

  return enriched;
};
