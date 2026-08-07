import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";

  phone?: string;
  bio?: string;
  address?: string;
  location?: string;
  avatar?: string;
  createdAt?: string;
}

export interface AuthProvider {
  _id: string;
  name: string;
  email: string;

  phone?: string;
  category?: string;
  location?: string;
  experience?: string;

  skills?: string[];
  description?: string;
 profilePhoto?: string;
 shopPhotos?: string[];

  rating: number;
  reviewCount?: number;

  status?: "pending" | "approved" | "rejected";
  rejectionReason?: string;

  createdAt: string;
}

interface AuthContextType {
  // Customer/Admin
  user: AuthUser | null;
  token: string | null;

  // Provider
  provider: AuthProvider | null;
  providerToken: string | null;

  isAuthenticated: boolean;
  isLoading: boolean;

  // Customer/Admin auth
  login: (user: AuthUser, token: string) => void;
  logout: () => void;

  // Provider auth
  loginProvider: (
    provider: AuthProvider,
    token: string
  ) => void;
  logoutProvider: () => void;

  // Update user profile
  updateUser: (user: AuthUser) => void;

  // Update provider
updateProvider:(provider:AuthProvider)=>void;
}



const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [provider, setProvider] =
    useState<AuthProvider | null>(null);

  const [providerToken, setProviderToken] =
    useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);


  // Restore authentication after refresh
  useEffect(() => {
    // Customer/Admin
    const storedUser = localStorage.getItem("userInfo");
    const storedToken = localStorage.getItem("userToken");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }


    // Provider
    const storedProvider =
      localStorage.getItem("providerInfo");

    const storedProviderToken =
      localStorage.getItem("providerToken");


    if (storedProvider && storedProviderToken) {
      setProvider(JSON.parse(storedProvider));
      setProviderToken(storedProviderToken);
    }


    setIsLoading(false);
  }, []);



  // Customer/Admin login
  const login = (
    userData: AuthUser,
    userToken: string
  ) => {
    setUser(userData);
    setToken(userToken);

    localStorage.setItem(
      "userInfo",
      JSON.stringify(userData)
    );

    localStorage.setItem(
      "userToken",
      userToken
    );
  };



  // Customer/Admin logout
  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("userInfo");
    localStorage.removeItem("userToken");
  };



  // Provider login
  const loginProvider = (
    providerData: AuthProvider,
    providerTokenValue: string
  ) => {
    setProvider(providerData);
    setProviderToken(providerTokenValue);

    localStorage.setItem(
      "providerInfo",
      JSON.stringify(providerData)
    );

    localStorage.setItem(
      "providerToken",
      providerTokenValue
    );
  };



  // Provider logout
  const logoutProvider = () => {
    setProvider(null);
    setProviderToken(null);

    localStorage.removeItem("providerInfo");
    localStorage.removeItem("providerToken");
  };



  // Update customer profile
  const updateUser = (
    updatedUser: AuthUser
  ) => {
    setUser(updatedUser);

    localStorage.setItem(
      "userInfo",
      JSON.stringify(updatedUser)
    );
  };

const updateProvider = (
 updatedProvider:AuthProvider
)=>{
 setProvider(updatedProvider);

 localStorage.setItem(
 "providerInfo",
 JSON.stringify(updatedProvider)
 );
};

const refreshProvider = async () => {
  if (!providerToken) return;

  try {
    const response = await fetch(
      "http://localhost:5000/api/providers/my-provider",
      {
        headers:{
          Authorization:`Bearer ${providerToken}`
        }
      }
    );

    const data = await response.json();

    updateProvider(data);

  } catch(error){
    console.error(error);
  }
};

  return (
    <AuthContext.Provider
      value={{
        user,
        token,

        provider,
        providerToken,

        isAuthenticated: !!user  || !!provider,
        isLoading,

        login,
        logout,

        loginProvider,
        logoutProvider,

        updateUser,
        updateProvider
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}



export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}