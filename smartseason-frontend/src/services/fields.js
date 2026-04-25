// Thin domain wrapper around the API client (kept separate so pages stay simple)
import { api } from '../api/client.js'
export const fieldsService = {
  list:   (params) => api.listFields(params),
  get:    (id) => api.getField(id),
  create: (payload) => api.createField(payload),
  update: (id, payload) => api.updateField(id, payload),
  remove: (id) => api.deleteField(id),
  assign: (id, agent_id) => api.assignAgent(id, agent_id),
}
