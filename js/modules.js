/**
 * AppModules — registry for quiz modules.
 * Each module registers its submodules and task generators here.
 */
const AppModules = (function () {
  const modules = [];

  /**
   * Register a module.
   * @param {{ id: string, name: string, submodules: Array<{id:string, name:string, generators: Function[]}> }} mod
   */
  function register(mod) {
    modules.push(mod);
  }

  /** @returns {typeof modules} */
  function getAll() {
    return modules;
  }

  return { register, getAll };
})();
