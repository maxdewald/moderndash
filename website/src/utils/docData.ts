import extractedTypes from '$assets/extractedTypes.json'

import { ProjectParser } from 'typedoc-json-parser'

export const docData = new ProjectParser({ data: extractedTypes as ProjectParser.Json, dependencies: {} })
