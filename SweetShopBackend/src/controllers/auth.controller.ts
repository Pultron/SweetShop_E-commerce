import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import knex from '../database';

export async function register(req: Request, res: Response) {
  const { nombre, email, password } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Nombre, email y password son obligatorios.' });
  }

  try {
    const existingUser = await knex('users').where({ email }).first();

    if (existingUser) {
      return res.status(409).json({ error: 'Ya existe un usuario con ese email.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [newUser] = await knex('users')
      .insert({
        nombre,
        email,
        password: hashedPassword
      })
      .returning(['id', 'nombre', 'email']);

    const token = jwt.sign(
      { id: newUser.id },
      process.env.JWT_SECRET || 'sweetshop_secret_key_change_me',
      { expiresIn: '8h' }
    );

    res.status(201).json({ token, user: newUser });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({ error: 'Error interno al registrar usuario.' });
  }
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y password son obligatorios.' });
  }

  try {
    const user = await knex('users').where({ email }).first();

    if (!user) {
      return res.status(401).json({ error: 'Credenciales invalidas.' });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales invalidas.' });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || 'sweetshop_secret_key_change_me',
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Error al iniciar sesion:', error);
    res.status(500).json({ error: 'Error interno al iniciar sesion.' });
  }
}
