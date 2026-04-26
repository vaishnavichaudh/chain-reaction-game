import React from 'react';

const AuthContext = React.createContext({
  user: null,
  token: null,
  setUser: () => {},
  setToken: () => {},
  logout: () => {}
});

export default AuthContext;