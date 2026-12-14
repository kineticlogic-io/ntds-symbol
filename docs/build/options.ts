// Reads an exported options interface (`SymbolOptions`, `TrackHistoryOptions`,
// `HistoryMarkOptions`) from its TypeScript
// declaration, so the guide's options tables are written by the compiler from the same source the
// package ships.
import { join } from 'node:path'
import ts from 'typescript'

export interface OptionRow {
  name: string
  type: string
  optional: boolean
  /** The option's doc comment, as plain text. */
  doc: string
}

export interface OptionsReader {
  /** The members of an exported interface, or `undefined` when `name` is not one. */
  optionsOf(name: string): OptionRow[] | undefined
}

export function createOptionsReader(root: string): OptionsReader {
  const srcDir = join(root, 'src')
  const entry = join(srcDir, 'index.ts')
  const program = ts.createProgram([entry], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    resolveJsonModule: true,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
  })
  const checker = program.getTypeChecker()
  const file = program.getSourceFile(entry)
  const moduleSymbol = file && checker.getSymbolAtLocation(file)
  const exported = new Map<string, ts.Symbol>()
  if (moduleSymbol) for (const sym of checker.getExportsOfModule(moduleSymbol)) exported.set(sym.name, sym)

  /** `'one' | 'few' | 'many'` for an option typed by a named union of literals such as `RaidSize`. */
  const literalUnion = (type: ts.Type): string | undefined => {
    const union = checker.getNonNullableType(type)
    if (!union.isUnion() || !union.aliasSymbol) return undefined
    if (!union.types.every(t => t.isLiteral())) return undefined
    const alias = union.aliasSymbol.declarations?.find(ts.isTypeAliasDeclaration)
    return alias?.type.getText().replace(/\s+/g, ' ').replace(/^\| /, '')
  }

  return {
    optionsOf(name) {
      const exportSym = exported.get(name)
      if (!exportSym) return undefined
      const sym = exportSym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exportSym) : exportSym
      const decl = sym.declarations?.find(ts.isInterfaceDeclaration)
      if (!decl) return undefined
      return checker.getDeclaredTypeOfSymbol(sym).getProperties().map(p => {
        const member = p.declarations?.[0]
        const written = member && ts.isPropertySignature(member) && member.type ? member.type.getText().replace(/\s+/g, ' ') : undefined
        return {
          name: p.name,
          type: literalUnion(checker.getTypeOfSymbolAtLocation(p, decl)) ?? written ?? 'unknown',
          optional: (p.flags & ts.SymbolFlags.Optional) !== 0,
          doc: ts.displayPartsToString(p.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim(),
        }
      })
    },
  }
}
