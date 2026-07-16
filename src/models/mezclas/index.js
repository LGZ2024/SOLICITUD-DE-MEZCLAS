import { crudMethods } from './crud.js'
import { workflowMethods } from './workflow.js'
import { queryMethods } from './queries.js'

class MezclaModel {}

Object.assign(MezclaModel, crudMethods, workflowMethods, queryMethods)

export { MezclaModel }
