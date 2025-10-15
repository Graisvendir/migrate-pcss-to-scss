const path = require('path');

module.exports = {
  target: 'node',
  mode: 'production',
  entry: {
    migrator: './src/MigrationRunner.ts',
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: [
          {
            loader: 'ts-loader',
            options: {
              configFile: 'tsconfig.webpack.json',
            },
          },
        ],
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
