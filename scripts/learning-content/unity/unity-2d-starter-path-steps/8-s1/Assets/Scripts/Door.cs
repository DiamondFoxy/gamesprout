using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;

public class Door : MonoBehaviour
{
    public GameObject message;
    bool won;

    void OnTriggerEnter2D(Collider2D other)
    {
        if (!other.CompareTag("Player")) return;
        if (!BatteryCounter.Instance.Complete) return;
        won = true;
        message.SetActive(true);
        Time.timeScale = 0;
    }

    void Update()
    {
        if (!won || !Keyboard.current.enterKey.wasPressedThisFrame) return;
        Time.timeScale = 1;
        SceneManager.LoadScene(0);
    }
}
