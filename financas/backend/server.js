import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import dns from 'node:dns';
import cors from 'cors';

// Alexander da Silva Fernandes
// RA 251070


// tive um problema com o dns do windows que nao está mantendo a conexão, então em pesquisa que fiz achei essa opção
// tive que fazer o import do DNS do node para poder rodar o server.js
// (erro "querySrv ECONNREFUSED") dentro do Node.

dns.setServers(['8.8.8.8','1.1.1.1']);

const app = express();
app.use(express.json()); // API aceitando JSON

app.use(cors({
  origin: 'http://localhost:4200', // URL do Angular
  methods: ['GET', 'POST', 'PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false
})); // Habilitando CORS para todas as rotas

//Conexão com o MongoDB Atlas

mongoose.connect(process.env.MONGODB_URI,{ dbName:'financas' })
.then(() => console.log('Conectado ao MongoDB'))
.catch(err => console.log('Erro de Conexão com o MongoDB:', err.message));


//Modelo Financas

const FinancasSchema = new mongoose.Schema({
    descricao: { type: String, required: true, trim: true, minlength: 3 },
    valor: { type: Number, required: true, min: 0.01 },
    tipo: { type: String, required: true, enum: ['receita', 'despesa'] },
    categoria: { type: String, required: true, trim: true },
    data: { type: Date, required: true } }, { collection:'GestaoFinanceira',timestamps:true }
);
const Financas = mongoose.model('Financas', FinancasSchema);


//Rotas inicial

app.get('/', (req, res) => res.json ({msg:'API rodando'}));

//Criando uma nova entrada de finanças

app.post('/financas', async (req, res) => {
  try {
   const financa = await Financas.create(req.body);
   res.status(201).json(financa);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

//Listando todas as finanças

app.get('/financas',async (req, res) => {
  try {
    const finances = await Financas.find ();
    res.json(finances);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//iniciando o servidor
app.listen(process.env.PORT, () =>
 console.log(`Servidor rodando em http://localhost:${process.env.PORT}`));

//Finalização da CRUD de finanças

app.put('/financas/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const financa = await Financas.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true, overwrite : true }
    );
    if (!financa) return res.status(404).json({ error: 'Finança não encontrada' });
    res.json(financa);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

//Deletando uma entrada de finanças

app.delete('/financas/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const financa = await Financas.findByIdAndDelete(req.params.id);
    if (!financa) return res.status(404).json({ error: 'Finança não encontrada'});
    res.json({ message: 'Finança deletada com sucesso' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//Rota para buscar uma entrada de finanças por ID

app.get('/financas/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
  }
  const financa = await Financas.findById(req.params.id);
  if (!financa) return res.status(404).json({ error: 'Finança não encontrada' });
  res.json(financa);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  });
