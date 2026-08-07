import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import toast from "react-hot-toast";
import socket from "../socket";

import type { Notification } from "../types/notification";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notificationService";

import { useAuth } from "./AuthContext";


interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;

  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}


const NotificationContext =
  createContext<NotificationContextType | undefined>(undefined);



export const NotificationProvider = ({
  children,
}: {
  children: ReactNode;
}) => {


  const [notifications,setNotifications] =
    useState<Notification[]>([]);


  const [loading,setLoading] =
    useState(true);



  const {
    user,
    token,
    provider,
    providerToken,
    updateProvider,
  } = useAuth();



  const currentAccount =
    provider ?? user;


  const currentToken =
    providerToken ?? token;



  const currentAccountType =
    provider ? "Provider" : "User";




  const fetchNotifications = async () => {

    if(!currentToken){
      setNotifications([]);
      setLoading(false);
      return;
    }


    try{

      const data =
        await getNotifications(currentToken);

      setNotifications(data.notifications);

    }
    catch(error){

      console.error(error);

    }
    finally{

      setLoading(false);

    }

  };




  useEffect(()=>{


    if(!currentAccount || !currentToken){
      setLoading(false);
      return;
    }



    const registerSocket = ()=>{

      socket.emit("register",{

        id:currentAccount._id,

        type:currentAccountType,

      });

    };



    socket.connect();



    socket.on(
      "connect",
      registerSocket
    );



    fetchNotifications();



    return ()=>{

      socket.off(
        "connect",
        registerSocket
      );

      socket.disconnect();

    };


  },[
    currentAccount,
    currentToken,
    currentAccountType
  ]);







  useEffect(()=>{


    const handleNotification =
      (notification:Notification)=>{


        setNotifications(prev=>[
          notification,
          ...prev
        ]);



        toast.success(
          notification.title
        );



        // refresh provider status after admin approval/rejection

        if(
          provider &&
          providerToken &&
          (
            notification.type as string === "provider_approved" ||
            notification.type as string === "provider_rejected"
          )
        ){


          fetch(
            "http://localhost:5000/api/providers/my-provider",
            {
              headers:{
                Authorization:
                `Bearer ${providerToken}`
              }
            }
          )
          .then(res=>res.json())
          .then(data=>{

            updateProvider(data);

          })
          .catch(err=>{

            console.error(
              "Provider refresh failed",
              err
            );

          });

        }

      };




    socket.on(
      "notification",
      handleNotification
    );



    return ()=>{

      socket.off(
        "notification",
        handleNotification
      );

    };


  },[
    provider,
    providerToken,
    updateProvider
  ]);






  const markAsRead = async(id:string)=>{


    if(!currentToken)
      return;



    await markNotificationAsRead(
      id,
      currentToken
    );



    setNotifications(prev=>

      prev.map(notification=>

        notification._id===id

        ?
        {
          ...notification,
          isRead:true
        }

        :
        notification

      )

    );


  };






  const markAllAsRead = async()=>{


    if(!currentToken)
      return;



    await markAllNotificationsAsRead(
      currentToken
    );



    setNotifications(prev=>

      prev.map(notification=>({

        ...notification,
        isRead:true

      }))

    );

  };





  const unreadCount =
    notifications.filter(
      n=>!n.isRead
    ).length;






  return (

    <NotificationContext.Provider

      value={{

        notifications,

        unreadCount,

        loading,

        fetchNotifications,

        markAsRead,

        markAllAsRead,

      }}

    >

      {children}

    </NotificationContext.Provider>

  );

};






export const useNotification = ()=>{


  const context =
    useContext(NotificationContext);



  if(!context){

    throw new Error(
      "useNotification must be used inside NotificationProvider"
    );

  }



  return context;

};