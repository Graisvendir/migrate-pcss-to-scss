const path = require('path');

module.exports = {
  mode: 'production',
  entry: './src/MigrationRunner.ts',
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: ['.ts', '.js'],
  },
  output: {
    filename: 'migrator.js',
    path: path.resolve(__dirname, 'dist'),
  },
};
