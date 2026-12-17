declare module '@vitejs/plugin-react' {
  const react: (options?: Record<string, unknown>) => import('vite').PluginOption;
  export default react;
}
